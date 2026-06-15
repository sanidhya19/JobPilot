from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # LLM
    llm_provider: str = "groq"
    llm_model:    str = "llama-3.3-70b-versatile"
    llm_api_key:  str = ""
    ollama_base_url: str = "http://localhost:11434"

    # Job boards
    linkedin_email:      str = ""
    linkedin_password:   str = ""
    indeed_publisher_id: str = ""

    # Apollo
    apollo_api_key: str = ""

    # Outreach
    gmail_client_id:      str = ""
    gmail_client_secret:  str = ""
    gmail_refresh_token:  str = ""

    # Google Sheets
    google_sheets_id:             str = ""
    google_service_account_json:  str = ""

    # App
    match_threshold:          int = 80
    auto_apply_threshold:     int = 85
    scan_time:                str = "07:00"
    outreach_time:            str = "08:00"
    sheets_sync_interval_min: int = 30

    class Config:
        env_file = "config/.env"


settings = Settings()