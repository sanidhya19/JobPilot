import json
from google.oauth2.service_account import Credentials
from googleapiclient.discovery import build
from src.db import models
from src.utils.logger import log
from config.settings import settings

SCOPES  = ["https://www.googleapis.com/auth/spreadsheets"]
HEADERS = ["Role", "Company", "Date Applied", "Resume Version", "Outreach Sent", "Status", "Notes"]

def _get_service():
    info = json.loads(settings.google_service_account_json)
    creds = Credentials.from_service_account_info(info, scopes = SCOPES)
    return build("sheets", "v4", credentials = creds).spreadsheets()

def _ensure_headers(service):
    result = service.values().get(
        spreadsheetId = settings.google_sheets_id,
        range = 'Sheet1!A1:G1'
    ).execute()
    
    if not result.get("values"):
        service.values().update(
            spreadsheetId=settings.google_sheets_id,
            range="Sheet1!A1",
            valueInputOption="RAW",
            body={"values": [HEADERS]},
        ).execute()
        
def add_row(app: models.Application):
    if not settings.google_sheets_id:
        return
    try:
        service = _get_service()
        _ensure_headers(service)

        row = [
            app.role,
            app.company,
            app.date_applied.strftime("%Y-%m-%d %H:%M") if app.date_applied else "",
            app.resume_version,
            "Yes" if app.outreach_sent else "No",
            app.status,
            app.notes or "",
        ]

        result = service.values().append(
            spreadsheetId=settings.google_sheets_id,
            range="Sheet1!A:G",
            valueInputOption="RAW",
            insertDataOption="INSERT_ROWS",
            body={"values": [row]},
        ).execute()

        updated_range = result.get("updates", {}).get("updatedRange", "")
        if updated_range:
            row_num = int(updated_range.split("!A")[1].split(":")[0])
            app.sheets_row = row_num

        log("sheets_sync", "ok", f"Added row for {app.role} at {app.company}")

    except Exception as e:
        log("sheets_sync", "err", f"Failed to add row: {e}")


def update_row(app: models.Application):
    if not settings.google_sheets_id or not app.sheets_row:
        return
    try:
        service = _get_service()

        row = [
            app.role,
            app.company,
            app.date_applied.strftime("%Y-%m-%d %H:%M") if app.date_applied else "",
            app.resume_version,
            "Yes" if app.outreach_sent else "No",
            app.status,
            app.notes or "",
        ]

        service.values().update(
            spreadsheetId=settings.google_sheets_id,
            range=f"Sheet1!A{app.sheets_row}:G{app.sheets_row}",
            valueInputOption="RAW",
            body={"values": [row]},
        ).execute()

        log("sheets_sync", "ok", f"Updated row for {app.role} at {app.company}")

    except Exception as e:
        log("sheets_sync", "err", f"Failed to update row: {e}")