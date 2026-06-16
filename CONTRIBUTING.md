# Contributing to JobPilot

Thanks for your interest in contributing. Here's how to get started.

## Reporting bugs

Open an issue and include:
- What you were doing when the bug occurred
- What you expected to happen
- What actually happened
- Your OS, Python version, and Node version
- Any relevant logs from the Logs tab

## Suggesting features

Open an issue with the label `enhancement` and describe:
- The problem you're trying to solve
- How you'd expect the feature to work
- Any alternatives you've considered

## Submitting a pull request

1. Fork the repo
2. Create a branch: `git checkout -b feature/your-feature-name`
3. Make your changes
4. Test that the backend starts and the frontend builds without errors
5. Commit with a clear message: `git commit -m "add: your feature description"`
6. Push and open a PR against `main`

## Dev setup

```bash
# Backend
cd backend
pip install -r requirements.txt
playwright install chromium
cp config/.env.example config/.env
python main.py

# Frontend
cd frontend
npm install
npm run dev
```

## Areas that need help

- Indeed scraping is currently unreliable — better selectors welcome
- LinkedIn rate limiting — a smarter retry/session strategy would help
- More job board integrations — Greenhouse, Lever, Ashby direct APIs
- Docker setup for easier onboarding
- Tests — there are none yet, any coverage is welcome

## Code style

- Python: follow PEP 8, keep functions small and focused
- JavaScript: functional React components, no class components
- Commit messages: `add:`, `fix:`, `update:`, `remove:` prefixes

## Questions

Open an issue and tag it `question`.
