from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text
from sqlalchemy.sql import func
from src.db.database import Base

class Job(Base):
    __tablename__ = "jobs"
    
    id = Column(Integer, primary_key = True, index = True)
    title = Column(String)
    company = Column(String)
    source = Column(String)
    location = Column(String)
    url = Column(String, unique = True)
    description = Column(Text)
    match_score = Column(Float, default = 0)
    match_reasons = Column(Text)
    status = Column(String, default="new")
    logo = Column(String, default = "🏢")
    posted_at = Column(String)
    found_at = Column(DateTime, server_default = func.now())
    
    
class Application(Base):
    __tablename__ = "applications"
    
    id = Column(Integer, primary_key = True, index = True)
    job_id = Column(Integer)
    role = Column(String)
    company = Column(String)
    date_applied = Column(DateTime, server_default = func.now())
    resume_version = Column(String)
    outreach_sent = Column(Boolean, default = False)
    status = Column(String, default = "applied")
    notes = Column(Text, default = " ")
    sheets_row = Column(Integer)
    
    
class OutreachDraft(Base):
    __tablename__ = "outreach_drafts"

    id         = Column(Integer, primary_key=True, index=True)
    job_id     = Column(Integer)
    name       = Column(String)
    role       = Column(String)
    company    = Column(String)
    channel    = Column(String)
    body       = Column(Text)
    preview    = Column(String)
    status     = Column(String, default="pending")
    avatar     = Column(String, default="👤")
    profile_url = Column(String)
    sent_at    = Column(DateTime, nullable=True)
    created_at = Column(DateTime, server_default=func.now())


class ResumeVersion(Base):
    __tablename__ = "resume_versions"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    source = Column(Text)
    job_title = Column(String)
    saved_at = Column(DateTime, server_default=func.now())
    is_base = Column(Boolean, default=False)


class Log(Base):
    __tablename__ = "logs"

    id = Column(Integer, primary_key=True, index=True)
    time = Column(DateTime, server_default=func.now())
    service = Column(String)
    level = Column(String)
    message = Column(Text)
    created_at = Column(DateTime, server_default=func.now())
    
class UserPreferences(Base):
    __tablename__ = "user_preferences"

    id         = Column(Integer, primary_key=True, index=True)
    job_titles = Column(String, default="")
    updated_at = Column(DateTime, server_default=func.now())