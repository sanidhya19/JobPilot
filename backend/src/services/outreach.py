import asyncio
import datetime
import httpx
from playwright.async_api import async_playwright
from src.db import models
from src.services.llm import generate
from src.utils.logger import log
from config.settings import settings


async def find_recruiters_linkedin(company: str, limit: int = 3) -> list[dict]:
    found = []
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            page = await browser.new_page()

            await page.goto("https://www.linkedin.com/login", timeout=15000)
            await page.fill("#username", settings.linkedin_email)
            await page.fill("#password", settings.linkedin_password)
            await page.click("button[type='submit']")
            await page.wait_for_url("https://www.linkedin.com/feed/", timeout=15000)

            await page.goto(
                f"https://www.linkedin.com/search/results/people/?keywords=recruiter%20{company.replace(' ', '%20')}&origin=GLOBAL_SEARCH_HEADER",
                timeout=15000
            )
            await page.wait_for_selector(".reusable-search__result-container", timeout=10000)
            cards = await page.query_selector_all(".reusable-search__result-container")

            for card in cards:
                if len(found) >= limit:
                    break
                name_el  = await card.query_selector(".entity-result__title-text")
                title_el = await card.query_selector(".entity-result__primary-subtitle")
                link_el  = await card.query_selector("a.app-aware-link")

                if not name_el:
                    continue

                name  = (await name_el.inner_text()).strip().split("\n")[0]
                title = (await title_el.inner_text()).strip() if title_el else "Recruiter"
                url   = await link_el.get_attribute("href") if link_el else ""

                if any(k in title.lower() for k in ["recruit", "talent", "hiring", "hr", "people"]):
                    found.append({
                        "name":       name,
                        "role":       title,
                        "profileUrl": url,
                        "source":     "linkedin",
                    })

            await browser.close()
    except Exception as e:
        log("outreach", "warn", f"LinkedIn recruiter search failed for {company}: {e}")
    return found


def find_recruiters_apollo(company: str, limit: int = 3) -> list[dict]:
    if not settings.apollo_api_key:
        return []
    try:
        res = httpx.post(
            "https://api.apollo.io/v1/mixed_people/search",
            headers={"Content-Type": "application/json", "Cache-Control": "no-cache"},
            json={
                "api_key": settings.apollo_api_key,
                "q_organization_name": company,
                "person_titles": ["Recruiter", "Talent Acquisition", "Hiring Manager", "Engineering Manager", "Tech Recruiter"],
                "per_page": limit,
            },
            timeout=15,
        )
        data = res.json()
        people = data.get("people", [])
        return [
            {
                "name":   f"{p.get('first_name', '')} {p.get('last_name', '')}".strip(),
                "email":  p.get("email", ""),
                "role":   p.get("title", "Recruiter"),
                "source": "apollo",
            }
            for p in people[:limit]
        ]
    except Exception as e:
        log("outreach", "warn", f"Apollo search failed for {company}: {e}")
    return []


def find_recruiters(company: str, job_title: str, limit: int = 3) -> list[dict]:
    recruiters = asyncio.run(find_recruiters_linkedin(company, limit))
    if recruiters:
        log("outreach", "ok", f"Found {len(recruiters)} recruiter(s) via LinkedIn for {company}")
        return recruiters
    log("outreach", "info", f"LinkedIn found nothing for {company}, trying Apollo")
    recruiters = find_recruiters_apollo(company, limit)
    if recruiters:
        log("outreach", "ok", f"Found {len(recruiters)} recruiter(s) via Apollo for {company}")
        return recruiters
    log("outreach", "warn", f"No recruiters found for {company}, using generic")
    return [{"name": f"Hiring Team at {company}", "role": "Recruiter", "source": "generic"}]


def generate_drafts_for_job(job: models.Job, channel: str, db) -> list[models.OutreachDraft]:
    base = db.query(models.ResumeVersion).filter_by(is_base=True).first()
    resume_summary = base.source[:1000] if base else ""

    recruiters = find_recruiters(job.company, job.title, limit=3)
    drafts = []

    for recruiter in recruiters:
        channel_instruction = (
            "Write a concise LinkedIn connection message under 300 characters."
            if channel == "linkedin"
            else "Write a professional cold email with a subject line and body."
        )

        prompt = f"""You are a job seeker writing outreach to get noticed for a role.
{channel_instruction}

RECIPIENT: {recruiter['name']} — {recruiter.get('role', 'Recruiter')} at {job.company}
JOB: {job.title} at {job.company}
MY RESUME SUMMARY: {resume_summary}

Be specific, mention one relevant skill or experience, and keep it human.
Return ONLY the message text, no preamble, no subject line label."""

        try:
            body = generate(prompt, max_tokens=300)

            draft = models.OutreachDraft(
                job_id=job.id,
                name=recruiter["name"],
                role=recruiter.get("role", "Recruiter"),
                company=job.company,
                channel=channel,
                body=body,
                preview=body[:80] + "...",
                status="pending",
                profile_url=recruiter.get("profileUrl", ""),
            )
            db.add(draft)
            db.commit()
            db.refresh(draft)
            log("outreach", "ok", f"Draft created for {recruiter['name']} at {job.company}")
            drafts.append(draft)
        except Exception as e:
            log("outreach", "err", f"Draft generation failed for {recruiter['name']} at {job.company}: {e}")

    return drafts


def generate_draft(job: models.Job, channel: str, db) -> models.OutreachDraft:
    drafts = generate_drafts_for_job(job, channel, db)
    if not drafts:
        raise RuntimeError(f"No drafts generated for {job.company}")
    return drafts[0]


def send_draft(draft: models.OutreachDraft, db):
    try:
        if draft.channel == "email":
            _send_email(draft)
        elif draft.channel == "linkedin":
            _send_linkedin(draft)

        draft.status = "sent"
        draft.sent_at = datetime.datetime.now()
        db.commit()
        log("outreach", "ok", f"Sent {draft.channel} message to {draft.name} at {draft.company}")

    except Exception as e:
        log("outreach", "err", f"Failed to send to {draft.company}: {e}")
        raise


def _send_email(draft: models.OutreachDraft):
    from googleapiclient.discovery import build
    from google.oauth2.credentials import Credentials
    import base64
    import email.mime.text

    creds = Credentials(
        token=None,
        refresh_token=settings.gmail_refresh_token,
        client_id=settings.gmail_client_id,
        client_secret=settings.gmail_client_secret,
        token_uri="https://oauth2.googleapis.com/token",
    )
    service = build("gmail", "v1", credentials=creds)
    msg = email.mime.text.MIMEText(draft.body)
    msg["to"] = ""
    msg["subject"] = f"Regarding {draft.role} at {draft.company}"
    raw = base64.urlsafe_b64encode(msg.as_bytes()).decode()
    service.users().messages().send(userId="me", body={"raw": raw}).execute()


def _send_linkedin(draft: models.OutreachDraft):
    raise NotImplementedError("LinkedIn DM automation not yet implemented")