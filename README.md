# Crop Doctor

Crop Doctor helps growers get a first assessment from a plant photo. Open **Try an example** for a check that runs without API access. Switch between English, Urdu, and Hindi in the header.

## Run on Windows

Start the API from `backend/`.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000
```

In a second terminal, start the frontend from `frontend/`.

```powershell
npm.cmd install
npm.cmd run dev -- --host 0.0.0.0
```

Open `http://localhost:5173`. A phone on the same Wi-Fi can use the Network address printed by Vite, subject to Windows Firewall. The phone's photo-picker and camera behavior depends on its browser.

## Enable live diagnosis

Use the project-root `.env` with the named settings in `.env.example`. Set `ANTHROPIC_API_KEY` with your existing Claude credential. Set `CLAUDE_MODEL` only to override the default vision model. Restart the API after editing `.env`. Keep keys out of the frontend and version control. For deployment, set the frontend origin in `ALLOWED_ORIGIN` and the backend origin in the frontend's `VITE_API_URL`.

## DNotifier AI

The backend reads `DNOTIFIER_APP_ID` and `DNOTIFY_API_KEY` from the project-root `.env`. The latter is the DNotifier App Secret. The existing dashboard labels `App ID` and `App Secret` also work. Configure an AI provider and select a default model for this DNotifier app. If photo diagnosis is unavailable, DNotifier ranks preparation tips using only a coarse lighting category. The server falls back to locally ordered tips if DNotifier cannot reply.

## Checks

Run `python -m pytest` and `python -m ruff check .` from `backend/` with its environment active. Run `npm.cmd run build` from `frontend/`. Offline tests cover API validation and provider responses using a test double.
