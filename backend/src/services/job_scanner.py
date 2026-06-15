import asyncio
import json
from playwright.async_api import async_playwright
from src.db import models
from src.db.database import SessionLocal
from src.services.matcher import score_job
from src.services.llm import generate
from src.utils.logger import log
from config.settings import settings
import re


def get_search_keywords() -> list[str]:
    db = SessionLocal()
    try:
        prefs = db.query(models.UserPreferences).first()
        if not prefs or not prefs.job_titles.strip():
            log("job_scanner", "warn", "No job titles set — skipping scan")
            return []
        titles = [t.strip() for t in prefs.job_titles.split(",") if t.strip()]
        log("job_scanner", "info", f"Search keywords: {titles}")
        return titles
    finally:
        db.close()


async def scan_all():
    log("job_scanner", "info", "Starting job scan across all sources")

    keywords = get_search_keywords()
    if not keywords:
        log("job_scanner", "warn", "No job titles configured — go to Resume editor and save your resume first")
        return

    db = SessionLocal()
    try:
        base = db.query(models.ResumeVersion).filter_by(is_base=True).first()
        if not base:
            log("job_scanner", "warn", "No base resume found — skipping scan")
            return
        resume_text = base.source
    finally:
        db.close()

    jobs = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        for keyword in keywords:
            jobs += await _scan_linkedin(browser, resume_text, keyword)
            jobs += await _scan_indeed(browser, resume_text, keyword)
        await browser.close()

    log("job_scanner", "ok", f"Scan Completed - {len(jobs)} New Roles Found")


async def _get_linkedin_description(page, url: str) -> str:
    try:
        await page.goto(url, timeout=15000)
        await page.wait_for_selector(".description__text", timeout=8000)
        el = await page.query_selector(".description__text")
        if el:
            return (await el.inner_text()).strip()[:3000]
    except Exception:
        pass
    return ""


async def _scan_linkedin(browser, resume_text, keyword: str):
    found = []
    try:
        page = await browser.new_page()
        await page.goto(
            f"https://www.linkedin.com/jobs/search/?keywords={keyword.replace(' ', '+')}&f_TPR=r86400",
            timeout=15000
        )
        await page.wait_for_selector(".jobs-search__results-list", timeout=10000)
        cards = await page.query_selector_all(".jobs-search__results-list > li")

        job_data_list = []
        for card in cards[:20]:
            title    = await card.query_selector(".base-search-card__title")
            company  = await card.query_selector(".base-search-card__subtitle")
            location = await card.query_selector(".job-search-card__location")
            link     = await card.query_selector("a.base-card__full-link")

            if not all([title, company, location, link]):
                continue

            job_data_list.append({
                "title":    (await title.inner_text()).strip(),
                "company":  (await company.inner_text()).strip(),
                "location": (await location.inner_text()).strip(),
                "url":      await link.get_attribute("href"),
                "source":   "LinkedIn",
            })

        for job_data in job_data_list:
            if db_check(job_data["url"], job_data["title"], job_data["company"]):
                continue
            description = await _get_linkedin_description(page, job_data["url"])
            job_data["description"] = description
            job = _save_if_new(job_data, resume_text)
            if job:
                found.append(job)

        await page.close()
    except Exception as e:
        log("job_scanner", "err", f"LinkedIn Scan Failed ({keyword}): {e}")
    return found


async def _scan_indeed(browser, resume_text, keyword: str):
    found = []
    try:
        page = await browser.new_page()
        await page.goto(
            f"https://www.indeed.com/jobs?q={keyword.replace(' ', '+')}&fromage=1",
            timeout=15000
        )
        await page.wait_for_selector(".jobsearch-ResultsList", timeout=10000)
        cards = await page.query_selector_all(".job_seen_beacon")

        job_data_list = []
        for card in cards[:20]:
            title   = await card.query_selector("[data-testid='jobTitle']")
            company = await card.query_selector("[data-testid='company-name']")
            loc     = await card.query_selector("[data-testid='text-location']")
            link    = await card.query_selector("a[data-jk]")

            if not all([title, company, loc, link]):
                continue

            jk = await link.get_attribute("data-jk")
            job_data_list.append({
                "title":    (await title.inner_text()).strip(),
                "company":  (await company.inner_text()).strip(),
                "location": (await loc.inner_text()).strip(),
                "url":      f"https://www.indeed.com/viewjob?jk={jk}",
                "source":   "Indeed",
            })

        for job_data in job_data_list:
            if db_check(job_data["url"], job_data["title"], job_data["company"]):
                continue
            try:
                await page.goto(job_data["url"], timeout=15000)
                await page.wait_for_selector("#jobDescriptionText", timeout=8000)
                el = await page.query_selector("#jobDescriptionText")
                job_data["description"] = (await el.inner_text()).strip()[:3000] if el else ""
            except Exception:
                job_data["description"] = ""
            job = _save_if_new(job_data, resume_text)
            if job:
                found.append(job)

        await page.close()
    except Exception as e:
        log("job_scanner", "err", f"Indeed Scan Failed ({keyword}): {e}")
    return found

def _normalize(text: str) -> str:
    return re.sub(r'\s+', ' ', text.lower().strip())

def db_check(url: str, title: str, company: str) -> bool:
    db = SessionLocal()
    try:
        # Check by URL first (fast)
        if db.query(models.Job).filter_by(url=url).first():
            return True
        # Check by normalized title + company (catches same job, different URL)
        norm_title   = _normalize(title)
        norm_company = _normalize(company)
        jobs = db.query(models.Job).all()
        for j in jobs:
            if _normalize(j.title) == norm_title and _normalize(j.company) == norm_company:
                return True
        return False
    finally:
        db.close()


def _save_if_new(data, resume_text):
    db = SessionLocal()
    try:
        if db_check(data["url"], data["title"], data["company"]):
            log("job_scanner", "info", f"Skipping duplicate: {data['title']} at {data['company']}")
            return None

        score, reasons = score_job(data["title"], data.get("description", ""), resume_text)
        if score < settings.match_threshold:
            log("job_scanner", "info", f"Below threshold ({score}%): {data['title']} at {data['company']}")
            return None

        job = models.Job(
            title=data["title"],
            company=data["company"],
            location=data["location"],
            source=data["source"],
            url=data["url"],
            description=data.get("description", ""),
            match_score=score,
            match_reasons=json.dumps(reasons),
        )
        db.add(job)
        db.commit()
        db.refresh(job)
        log("job_scanner", "ok", f"New match: {job.title} at {job.company} ({score}%)")
        return job
    finally:
        db.close()


def run_scan():
    asyncio.run(scan_all())