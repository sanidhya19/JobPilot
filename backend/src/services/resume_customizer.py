import re
from src.db import models
from src.services.llm import generate
from src.utils.logger import log


def _get_bullet_points(source: str) -> list[str]:
    return re.findall(
        r'\\item\s+(.*?)(?=\\item|\\end\{highlights\}|\\end\{highlightsforbulletentries\})',
        source, re.DOTALL
    )


def _replace_bullet(source: str, old: str, new: str) -> str:
    return source.replace(old, new, 1)


def customise(job: models.Job, db) -> models.ResumeVersion:
    base = db.query(models.ResumeVersion).filter_by(is_base=True).first()
    if not base:
        raise ValueError("No base resume found")

    bullets = _get_bullet_points(base.source)
    if not bullets:
        raise ValueError("No bullet points found in resume")

    bullets_text = "\n".join([f"{i+1}. {b.strip()}" for i, b in enumerate(bullets)])

    prompt = f"""You are a resume editor. Rephrase the bullet points below to better match the job description.

STRICT RULES:
- Return ONLY the rephrased bullet points, numbered the same way
- Keep the exact same number of bullet points
- Do NOT add or remove bullet points
- Do NOT fabricate experience or skills
- Only add relevant keywords from the job description naturally
- Keep all LaTeX commands like \\textbf{{}} exactly as they are
- If a bullet is already relevant, return it unchanged

JOB TITLE: {job.title}
COMPANY: {job.company}
JOB DESCRIPTION:
{job.description[:1500]}

BULLET POINTS TO REPHRASE:
{bullets_text}"""

    try:
        result_text = generate(prompt, max_tokens=2000)

        new_bullets = []
        for line in result_text.split("\n"):
            line = line.strip()
            if not line:
                continue
            line = re.sub(r"^\d+\.\s*", "", line)
            new_bullets.append(line)

        if len(new_bullets) != len(bullets):
            log("resume_customizer", "warn", "Bullet count mismatch — using base resume")
            new_bullets = [b.strip() for b in bullets]

        customised_source = base.source
        for old, new in zip(bullets, new_bullets):
            customised_source = _replace_bullet(customised_source, old.strip(), new)

        version_name = f"v{_next_version(db)}-{job.company.lower().replace(' ', '')}"

        version = models.ResumeVersion(
            name=version_name,
            source=customised_source,
            job_title=job.title,
            is_base=False,
        )
        db.add(version)
        db.commit()
        db.refresh(version)
        log("resume_customizer", "ok", f"Customised resume for {job.title} at {job.company} → {version_name}")
        return version

    except Exception as e:
        log("resume_customizer", "err", f"Customisation failed for {job.title} at {job.company}: {e}")
        raise


def _next_version(db) -> int:
    return db.query(models.ResumeVersion).count() + 1