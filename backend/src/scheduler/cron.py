from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from src.utils.logger import log
from config.settings import settings

scheduler = BackgroundScheduler()

_config = {
    "jobScan":         {"enabled": True,  "time": settings.scan_time},
    "resumeCustomise": {"enabled": True},
    "autoApply":       {"enabled": False, "threshold": settings.auto_apply_threshold},
    "outreachDraft":   {"enabled": True,  "time": settings.outreach_time},
    "sheetsSync":      {"enabled": True,  "intervalMin": settings.sheets_sync_interval_min},
}


def run_pipeline():
    log("scheduler", "info", "Pipeline started")
    try:
        if _config["jobScan"]["enabled"]:
            from src.services.job_scanner import run_scan
            run_scan()

        if _config["resumeCustomise"]["enabled"] or _config["autoApply"]["enabled"]:
            _process_new_jobs()

        if _config["sheetsSync"]["enabled"]:
            _sync_sheets()

        log("scheduler", "ok", "Pipeline Complete")

    except Exception as e:
        log("scheduler", "err", f"Pipeline Failed: {e}")
        
def _process_new_jobs():
    import datetime
    from src.db.database import SessionLocal
    from src.db import models
    from src.services import resume_customizer
    from src.services import sheets_sync
    
    db = SessionLocal()
    try:
        threshold = _config["autoApply"]["threshold"]
        new_jobs  = db.query(models.Job).filter_by(status="new").all()

        for job in new_jobs:
            if _config["resumeCustomise"]["enabled"]:
                resume_customizer.customise(job, db)

            if _config["autoApply"]["enabled"] and job.match_score >= threshold:
                job.status = "applied"
                app = models.Application(
                    job_id=job.id,
                    role=job.title,
                    company=job.company,
                    date_applied=datetime.datetime.now(),
                    resume_version="auto",
                    status="applied",
                )
                db.add(app)
                db.commit()
                sheets_sync.add_row(app)
                log("scheduler", "ok", f"Auto-applied to {job.title} at {job.company}")

    except Exception as e:
        log("scheduler", "err", f"Job processing failed: {e}")
    finally:
        db.close()


def _generate_outreach():
    from src.db.database import SessionLocal
    from src.db import models
    from src.services import outreach as outreach_svc

    db = SessionLocal()
    try:
        jobs = db.query(models.Job).filter(
            models.Job.status.in_(["new", "applied"])
        ).limit(10).all()

        for job in jobs:
            existing = db.query(models.OutreachDraft).filter_by(job_id=job.id).first()
            if not existing:
                outreach_svc.generate_draft(job, "linkedin", db)

    except Exception as e:
        log("scheduler", "err", f"Outreach generation failed: {e}")
    finally:
        db.close()


def _sync_sheets():
    from src.db.database import SessionLocal
    from src.db import models
    from src.services import sheets_sync

    db = SessionLocal()
    try:
        unsynced = db.query(models.Application).filter(
            models.Application.sheets_row == None  # noqa
        ).all()
        for app in unsynced:
            sheets_sync.add_row(app)

    except Exception as e:
        log("scheduler", "err", f"Sheets sync failed: {e}")
    finally:
        db.close()


def start_scheduler():
    scan_h, scan_m = _config["jobScan"]["time"].split(":")
    outreach_h, outreach_m = _config["outreachDraft"]["time"].split(":")
    interval = _config["sheetsSync"]["intervalMin"]

    scheduler.add_job(
        run_pipeline,
        CronTrigger(hour=scan_h, minute=scan_m),
        id="daily_pipeline",
        replace_existing=True,
    )
    scheduler.add_job(
        _sync_sheets,
        "interval",
        minutes=interval,
        id="sheets_sync",
        replace_existing=True,
    )
    scheduler.start()
    log("scheduler", "info", f"Scheduler started - daily pipeline at {_config['jobScan']['time']}")


def get_config():
    return _config


def update_config(updates: dict):
    _config.update(updates)
    if scheduler.running:
        scheduler.remove_all_jobs()
        start_scheduler()


def get_next_runs():
    runs = []
    for job in scheduler.get_jobs():
        runs.append({
            "name": job.id,
            "description": job.name,
            "nextRun": str(job.next_run_time)[:16] if job.next_run_time else "—",
        })
    return runs