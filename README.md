# JobPilot

An automated job search pipeline that finds roles matching your resume, customises your resume for each position, helps you reach out to recruiters, and tracks every application — all from a single dashboard.

## What it does

- Scans LinkedIn and Indeed daily for roles matching your job titles
- Scores each job against your resume using AI
- Customises your resume for each matched role
- Finds recruiters and hiring managers and drafts outreach messages
- Tracks all applications with status updates
- Syncs your tracker to Google Sheets

## Stack

- **Frontend**: React + Vite
- **Backend**: Python + FastAPI
- **Database**: SQLite
- **Scheduler**: APScheduler
- **Resume**: LaTeX + pdflatex
- **Job scraping**: Playwright
- **AI**: Pluggable — Groq, Anthropic, OpenAI, Gemini, or Ollama

## Prerequisites

- Python 3.11+
- Node.js 18+
- pdflatex (`brew install basictex` on Mac, `sudo apt install texlive-full` on Linux)
- Playwright browsers (`playwright install chromium`)

## Quick start

### 1. Clone the repo

```bash
git clone https://github.com/yourusername/jobpilot.git
cd jobpilot
```

### 2. Set up the backend

```bash
cd backend
pip install -r requirements.txt
playwright install chromium
cp config/.env.example config/.env
```

### 3. Configure your `.env`

Open `backend/config/.env` and fill in:

```
# LLM — choose one: groq, anthropic, openai, gemini, ollama
LLM_PROVIDER=groq
LLM_MODEL=llama-3.3-70b-versatile
LLM_API_KEY=your_key_here

# LinkedIn (for job scanning and recruiter search)
LINKEDIN_EMAIL=your_email
LINKEDIN_PASSWORD=your_password
```

Everything else is optional and can be added later.

### 4. Start the backend

```bash
python main.py
```

Backend runs on `http://localhost:8000`.

### 5. Set up the frontend

```bash
cd ../frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

### 6. Get started

1. Open `http://localhost:5173`
2. Go to **Resume editor** and paste in your LaTeX resume
3. Hit **Save** — a prompt will ask what roles you're looking for
4. Enter your target job titles (e.g. `Software Engineer, Backend Developer`)
5. Hit **▶ Run now** to kick off your first scan

## LLM providers

Set `LLM_PROVIDER` and `LLM_API_KEY` in your `.env`:

| Provider | `LLM_PROVIDER` | Model example | Get key |
|---|---|---|---|
| Groq (recommended) | `groq` | `llama-3.3-70b-versatile` | [console.groq.com](https://console.groq.com) |
| Anthropic | `anthropic` | `claude-sonnet-4-20250514` | [console.anthropic.com](https://console.anthropic.com) |
| OpenAI | `openai` | `gpt-4o-mini` | [platform.openai.com](https://platform.openai.com) |
| Gemini | `gemini` | `gemini-2.0-flash` | [aistudio.google.com](https://aistudio.google.com) |
| Ollama (local) | `ollama` | `llama3.2` | [ollama.com](https://ollama.com) |

For Ollama, no API key needed — just set `OLLAMA_BASE_URL=http://localhost:11434`.

## Optional integrations

### Google Sheets sync

1. Create a blank spreadsheet at [sheets.google.com](https://sheets.google.com)
2. Copy the spreadsheet ID from the URL
3. Create a service account at [console.cloud.google.com](https://console.cloud.google.com), enable the Sheets API, download the JSON key
4. Share the spreadsheet with the service account email as editor
5. Add to `.env`:

```
GOOGLE_SHEETS_ID=your_sheet_id
GOOGLE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
```

### Apollo.io (recruiter finder fallback)

1. Get a free API key at [app.apollo.io](https://app.apollo.io/settings/integrations/api)
2. Add to `.env`:

```
APOLLO_API_KEY=your_key_here
```

### Gmail outreach

1. Set up OAuth credentials at [console.cloud.google.com](https://console.cloud.google.com)
2. Add to `.env`:

```
GMAIL_CLIENT_ID=
GMAIL_CLIENT_SECRET=
GMAIL_REFRESH_TOKEN=
```

## Project structure

```
jobpilot/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── config/
│   │   ├── .env.example
│   │   └── settings.py
│   └── src/
│       ├── api/routes.py
│       ├── db/
│       │   ├── database.py
│       │   └── models.py
│       ├── scheduler/cron.py
│       ├── services/
│       │   ├── llm.py
│       │   ├── job_scanner.py
│       │   ├── matcher.py
│       │   ├── resume_customizer.py
│       │   ├── outreach.py
│       │   └── sheets_sync.py
│       └── utils/
│           ├── logger.py
│           └── latex.py
│
└── frontend/
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── styles.css
        ├── components/
        │   ├── dashboard/
        │   ├── jobs/
        │   ├── resume/
        │   ├── outreach/
        │   ├── tracker/
        │   ├── schedule/
        │   └── logs/
        ├── hooks/
        ├── lib/api.js
        └── store/index.js
```

## Contributing

Pull requests are welcome. For major changes please open an issue first.

## License

MIT