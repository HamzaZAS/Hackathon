# Crop Doctor: AGENTS.md

Crop Doctor is a mobile-friendly web app for small farmers. They upload one photo of a sick plant, pick a language, and get the crop, the likely problem, a confidence level, low-cost actions and a read-aloud summary.
This is a 2-hour hackathon MVP. Claude API (vision) does the diagnosis. DNotify is integrated server-side (see Secrets). No database, no accounts.

## Priorities
- Time budget is 2 hours total. Build fast, and ship the fanciest thing by frontend that works.
- Put the major focus on the frontend. The demo is judged on how it looks and feels on a phone, so polish the screens, animations and result view first.
- Keep the backend minimal: one `/api/diagnose` endpoint and one `/api/health` endpoint, nothing more.
- Do not stop to ask about small decisions. Pick the simplest option, note it in one line, and keep going.
- Speed never overrides the Hard rules. The safety note, confidence level, no-doses rule and no-exposed-keys rule are never cut.

## Stack
- Frontend: React + Vite + Tailwind CSS, in `frontend/`
- Backend: Python 3.11+, FastAPI, Anthropic SDK, in `backend/`
- Voice: browser Web Speech API (text is always the fallback)
- Hosting: Vercel (frontend), Render (backend)
- Dev environment: Windows, VS Code, PowerShell

## Commands
Run each line separately in PowerShell.
Backend, from `backend/`:
- Setup: `python -m venv .venv`, then `.venv\Scripts\activate`, then `pip install -r requirements.txt`
- Run: `uvicorn app.main:app --reload --port 8000`
- Test: `pytest`
- Lint: `ruff check .`

Frontend, from `frontend/`:
- Setup: `npm install`
- Run: `npm run dev`
- Test: `npm run test`
- Lint: `npm run lint`
- Build: `npm run build`

Smoke test: `curl -F "image=@sample.jpg" -F "language=en" http://localhost:8000/api/diagnose`

## Folder structure
```
crop-doctor/
  AGENTS.md PRODUCT.md ARCHITECTURE.md DESIGN.md PLAN.md
  backend/app/        main.py, config.py, schemas.py, routes/, services/, prompts/
  backend/tests/
  frontend/src/       screens/, components/, lib/, i18n/
  workflows/          markdown SOPs (WAT framework)
  tools/              Python scripts for deterministic jobs
  .tmp/               disposable intermediates
  .env  .env.example
```

## Conventions
- Python: snake_case, type hints, Pydantic models for every request and response.
- React: function components, PascalCase files for components, camelCase for helpers.
- One screen per file in `screens/`. Shared UI goes in `components/`.
- All user-facing text lives in `i18n/`, never hardcoded in components.
- Commit messages: imperative, one change per commit.

## Secrets
- All keys live in `.env`, which is gitignored. Commit only `.env.example` with blank values.
- `ANTHROPIC_API_KEY`: Claude API. Backend only.
- `DNOTIFY_API_KEY`: DNotify API. Backend only. Read through `config.py`.
- On Render, set both as environment variables. Never put them in files.
- Never paste a real key into any `.md` file, a prompt, a log line or the frontend.

## Hard rules
- Never expose an API key to the browser. Frontend calls only our own backend.
- Never store photos. Process in memory, then discard.
- Never send photos or personal data to DNotify.
- Never give chemical or pesticide doses, in the prompt or in the UI.
- Never guess on a bad photo. Fill `retake_tips` instead.
- Always show the safety note and the confidence level on every result.
- Always validate file type (JPG, PNG, WebP) and size before upload and on the server.
- Always return a clear message and a retry path on failure. No blank screens.
- Never change the API response shape without updating ARCHITECTURE.md first.

## Project docs
- Product context (users, roles, scope): PRODUCT.md. Read before any feature work.
- Architecture (stack, schema, API, auth): ARCHITECTURE.md. Read before touching backend or data code.
- UI rules (colors, type, components): DESIGN.md. Read before any frontend work.
- Current plan: PLAN.md. Check which milestone we're on before starting.

## How to work (WAT framework)
- Workflows (`workflows/`) say what to do. Tools (`tools/`) do the work. You coordinate.
- Check `tools/` before writing a new script. Do not create or overwrite workflows without asking.
- When something fails: read the full error, fix the tool, retest, then record the lesson in the workflow.
- Ask before any run that costs API credits more than once.
- Work in small reviewable phases that follow PLAN.md. Finish one, report in a few lines, then start the next.
- Say plainly when something is broken or unverified. No optimistic summaries.
- Tell me before any consequential side effect, such as deleting files or rotating keys.
- Push back on anything not grounded in PRODUCT.md or the proposal.

- The API keys are in `.env` in the repo root. Check it for `DNOTIFY_API_KEY`, and load them in `config.py` with python-dotenv. Never print, log, copy or commit the key values, and never write them into any other file. use only this api key

- To start building: read PLAN.md and work on the first phase marked `todo`. Read PRODUCT.md and ARCHITECTURE.md before writing any code, and DESIGN.md before any frontend work. Set the phase to `doing`, then `done` once its done-condition is met, and update PLAN.md as you go.

- Before frontend work, open the reference page https://www.bbc.com/storyworks/specials/purchasing-powers/nature-on-the-board/ , extract its colors, fonts and animations into the DESIGN.md reference table, and replace the provisional values. If the page cannot be opened, say so and stop.