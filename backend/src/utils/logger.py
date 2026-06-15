import datetime
import sys


def log(service: str, level: str, message: str):
    print(f"[{level.upper()}] {service}: {message}", flush=True)
    try:
        from src.db.database import SessionLocal
        from src.db import models
        db = SessionLocal()
        entry = models.Log(
            time=datetime.datetime.now(),
            service=service,
            level=level,
            message=message,
        )
        db.add(entry)
        db.commit()
        db.close()
    except Exception as e:
        print(f"[LOG ERROR] {e}", flush=True)