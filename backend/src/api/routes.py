import datetime
import json
from typing import Optional
from src.utils.logger import log
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from src.db.database import get_db
from src.db import models
from src.services import job_scanner, resume_customizer, outreach, sheets_sync

router = APIRouter()


# ── Dashboard ─────────────────────────────────────────────────────────────────
@router.get("/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    jobs_today    = db.query(models.Job).count()
    applied       = db.query(models.Application).count()
    outreach_sent = db.query(models.OutreachDraft).filter_by(status="sent").count()
    interviews    = db.query(models.Application).filter_by(status="interview").count()
    matches       = db.query(models.Job).order_by(models.Job.match_score.desc()).limit(5).all()
    pending       = db.query(models.OutreachDraft).filter_by(status="pending").limit(4).all()
    logs          = db.query(models.Log).order_by(models.Log.created_at.desc()).limit(10).all()

    return {
        "stats": {
            "jobsToday":    jobs_today,
            "applied":      applied,
            "outreachSent": outreach_sent,
            "interviews":   interviews,
            "lastRun":      logs[0].time.strftime("%H:%M:%S") if logs else None,
        },
        "matches":  [_fmt_job(j) for j in matches],
        "outreach": [_fmt_draft(d) for d in pending],
        "activity": [_fmt_log(l) for l in logs],
    }


# ── Jobs ──────────────────────────────────────────────────────────────────────
@router.get("/jobs")
def get_jobs(db: Session = Depends(get_db)):
    jobs = db.query(models.Job).order_by(models.Job.match_score.desc()).all()
    return [_fmt_job(j) for j in jobs]


@router.post("/jobs/{job_id}/apply")
def apply_to_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(models.Job).get(job_id)
    if not job:
        raise HTTPException(404, "Job not found")

    job.status = "applied"
    app = models.Application(
        job_id=job_id,
        role=job.title,
        company=job.company,
        date_applied=datetime.datetime.now(),
        resume_version="base",
        status="applied",
    )
    db.add(app)
    db.commit()
    sheets_sync.add_row(app)
    return {"ok": True}


@router.post("/jobs/{job_id}/customise")
def customise_resume(job_id: int, db: Session = Depends(get_db)):
    job = db.query(models.Job).get(job_id)
    if not job:
        raise HTTPException(404, "Job not found")

    version = resume_customizer.customise(job, db)
    return {"versionId": version.id, "name": version.name}


# ── Resume ────────────────────────────────────────────────────────────────────
@router.get("/resume")
def get_resume(db: Session = Depends(get_db)):
    base = db.query(models.ResumeVersion).filter_by(is_base=True).first()
    versions = db.query(models.ResumeVersion).order_by(models.ResumeVersion.id.desc()).all()
    return {
        "source": base.source if base else "",
        "versions": [_fmt_version(v) for v in versions],
    }


class ResumeBody(BaseModel):
    source: str


@router.put("/resume")
def save_resume(body: ResumeBody, db: Session = Depends(get_db)):
    base = db.query(models.ResumeVersion).filter_by(is_base=True).first()
    if base:
        base.source = body.source
    else:
        base = models.ResumeVersion(
            name="base",
            source=body.source,
            is_base=True,
        )
        db.add(base)
    db.commit()
    return {"ok": True}


@router.post("/resume/compile")
def compile_resume(body: ResumeBody):
    from src.utils.latex import compile_latex
    pdf_url = compile_latex(body.source)
    return {"pdfUrl": pdf_url}


@router.get("/resume/versions/{version_id}")
def get_resume_version(version_id: int, db: Session = Depends(get_db)):
    v = db.query(models.ResumeVersion).get(version_id)
    if not v:
        raise HTTPException(404)
    return {"source": v.source}


# ── Outreach ──────────────────────────────────────────────────────────────────
@router.get("/outreach")
def get_outreach(db: Session = Depends(get_db)):
    drafts = db.query(models.OutreachDraft).order_by(models.OutreachDraft.created_at.desc()).all()
    return [_fmt_draft(d) for d in drafts]


class GenerateOutreachBody(BaseModel):
    jobId: int
    recruiterId: Optional[int] = None
    channel: str = "linkedin"


@router.post("/outreach/generate")
def generate_outreach(body: GenerateOutreachBody, db: Session = Depends(get_db)):
    job = db.query(models.Job).get(body.jobId)
    if not job:
        raise HTTPException(404)
    drafts = outreach.generate_drafts_for_job(job, body.channel, db)
    return [_fmt_draft(d) for d in drafts]


@router.post("/outreach/{draft_id}/approve")
def approve_outreach(draft_id: int, db: Session = Depends(get_db)):
    import datetime
    draft = db.query(models.OutreachDraft).get(draft_id)
    if not draft:
        raise HTTPException(404)
    draft.status = "sent"
    draft.sent_at = datetime.datetime.now()
    db.commit()
    log("outreach", "ok", f"Marked as sent: {draft.name} at {draft.company}")
    return {"ok": True}


class EditOutreachBody(BaseModel):
    body: str


@router.put("/outreach/{draft_id}")
def edit_outreach(draft_id: int, body: EditOutreachBody, db: Session = Depends(get_db)):
    draft = db.query(models.OutreachDraft).get(draft_id)
    if not draft:
        raise HTTPException(404)
    draft.body = body.body
    draft.preview = body.body[:80] + "..."
    db.commit()
    return {"ok": True}


@router.delete("/outreach/{draft_id}")
def discard_outreach(draft_id: int, db: Session = Depends(get_db)):
    draft = db.query(models.OutreachDraft).get(draft_id)
    if not draft:
        raise HTTPException(404)
    db.delete(draft)
    db.commit()
    return {"ok": True}


# ── Tracker ───────────────────────────────────────────────────────────────────
@router.get("/tracker")
def get_tracker(db: Session = Depends(get_db)):
    apps = db.query(models.Application).order_by(models.Application.id.desc()).all()
    return [_fmt_application(a) for a in apps]


class StatusBody(BaseModel):
    status: str


@router.put("/tracker/{app_id}")
def update_status(app_id: int, body: StatusBody, db: Session = Depends(get_db)):
    app = db.query(models.Application).get(app_id)
    if not app:
        raise HTTPException(404)
    app.status = body.status
    db.commit()
    sheets_sync.update_row(app)
    return {"ok": True}


# ── Schedule ──────────────────────────────────────────────────────────────────
@router.get("/schedule")
def get_schedule():
    from src.scheduler.cron import get_config
    return get_config()


@router.put("/schedule")
def save_schedule(config: dict):
    from src.scheduler.cron import update_config
    update_config(config)
    return {"ok": True}


@router.get("/schedule/next-runs")
def get_next_runs():
    from src.scheduler.cron import get_next_runs
    return get_next_runs()


# ── Logs ──────────────────────────────────────────────────────────────────────
@router.get("/logs")
def get_logs(db: Session = Depends(get_db)):
    logs = db.query(models.Log).order_by(models.Log.created_at.desc()).limit(200).all()
    return [_fmt_log(l) for l in logs]


# ── Run now ───────────────────────────────────────────────────────────────────
@router.post("/run")
def run_now():
    from src.scheduler.cron import run_pipeline
    run_pipeline()
    return {"ok": True}


# ── Formatters ────────────────────────────────────────────────────────────────
def _fmt_job(j):
    try:
        reasons = json.loads(j.match_reasons) if j.match_reasons else []
    except Exception:
        reasons = []
    return {
        "id":           j.id,
        "title":        j.title,
        "company":      j.company,
        "location":     j.location,
        "source":       j.source,
        "url":          j.url,
        "description":  j.description,
        "matchScore":   j.match_score,
        "matchReasons": reasons,
        "status":       j.status,
        "logo":         j.logo,
        "postedAt":     str(j.posted_at) if j.posted_at else "",
    }


def _fmt_draft(d):
    return {
        "id":         d.id,
        "jobId":      d.job_id,
        "name":       d.name,
        "role":       d.role,
        "company":    d.company,
        "channel":    d.channel,
        "body":       d.body,
        "preview":    d.preview,
        "status":     d.status,
        "avatar":     d.avatar,
        "profileUrl": getattr(d, "profile_url", None),
        "sentAt":     d.sent_at.strftime("%b %d, %H:%M") if d.sent_at else None,
        "time":       d.created_at.strftime("%H:%M") if d.created_at else "",
    }


def _fmt_application(a):
    return {
        "id": a.id,
        "jobId": a.job_id,
        "role": a.role,
        "company": a.company,
        "dateApplied": a.date_applied.strftime("%b %d") if a.date_applied else "",
        "resumeVersion": a.resume_version,
        "outreachSent": a.outreach_sent,
        "status": a.status,
        "notes": a.notes,
    }


def _fmt_version(v):
    return {
        "id": v.id,
        "name": v.name,
        "jobTitle": v.job_title,
        "savedAt": v.saved_at.strftime("%b %d") if v.saved_at else "",
        "isBase": v.is_base,
    }


def _fmt_log(l):
    return {
        "time": l.time.strftime("%H:%M:%S") if l.time else "",
        "service": l.service,
        "level": l.level,
        "message": l.message,
    }
    
    
# ── Preferences ───────────────────────────────────────────────────────────────
@router.get("/preferences")
def get_preferences(db: Session = Depends(get_db)):
    prefs = db.query(models.UserPreferences).first()
    if not prefs:
        return {"jobTitles": ""}
    return {"jobTitles": prefs.job_titles}

class PreferencesBody(BaseModel):
    jobTitles: str

@router.put("/preferences")
def save_preferences(body: PreferencesBody, db: Session = Depends(get_db)):
    prefs = db.query(models.UserPreferences).first()
    if prefs:
        prefs.job_titles = body.jobTitles
    else:
        prefs = models.UserPreferences(job_titles=body.jobTitles)
        db.add(prefs)
    db.commit()
    return {"ok": True}