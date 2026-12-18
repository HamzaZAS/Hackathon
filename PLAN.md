# PLAN.md: in what order

Status markers: `todo`, `doing`, `done`. Update as you go. Delete this file once the project is built.
Work one phase at a time. Report at the end of each phase before starting the next.

## Phase 0: Setup (0:00 - 0:20) `done`
- Create the repo, folders and `.env` from `.env.example`.
- Scaffold frontend and backend.
- Confirm what DNotify does and where its docs are.
- Done when: both apps run locally and say hello, and `.env` is gitignored.

## Phase 1: Diagnose endpoint (0:20 - 1:00) `doing`
- Build `POST /api/diagnose` with file validation.
- Write `prompts/diagnose.md` and the Pydantic schema, with one retry on bad JSON.
- Test with 10 photos using curl. Check how many credits one run costs before repeating.
- Done when: good photos return valid JSON, and a desk photo and a blurry photo return `retake_tips`.

## Phase 2: Screens (1:00 - 1:50) `doing`
- Build Home, Preview, Loading, Result and Unclear screens.
- Add client-side resize and connect to the backend.
- Apply the DESIGN.md tokens. If the reference values are still empty, use the provisional ones.
- Done when: photo to result works on a real phone.

## Phase 3: Language, audio, safety (1:50 - 2:20) `doing`
- Add the language picker, saved on the device, with Urdu right-to-left support.
- Add the Listen button with a text fallback.
- Add the safety note, privacy line and all error messages with Retry.
- Done when: every Must item (FR1 to FR9) works.

## Phase 4: Deploy and harden (2:20 - 2:45) `todo`
- Deploy the frontend to Vercel and the backend to Render. Tell me before changing any deploy settings.
- Set keys as host environment variables.
- Test on two phones, fix the worst bugs, add demo mode (FR11).
- Done when: the public link works and demo mode runs without a camera.

## Phase 5: Demo (2:45 - 3:00) `todo`
- Rehearse the 90-second demo: problem, live photo, local language with audio, bad photo handled honestly, what comes next.
- Record a backup video.
- Done when: the demo runs end to end and the backup video is saved.

## Checks before the demo
- 8 of 10 test photos get a sensible answer.
- A result appears in about 15 seconds or less. Time 10 requests.
- Every result shows the safety note and the confidence level.
- No API key appears in the frontend bundle or in Git history.

## Cut order if time runs short
Cut Could items first (FR12 to FR14), then demo mode polish. Never cut a Must item.

## Local implementation status
- Setup verified: Vite starts, the FastAPI health check responds directly and through Vite, and Git ignores the existing .env.
- Diagnose route implemented. Offline tests cover health, valid and invalid file inputs, server-side image normalization, an unclear provider response, and provider failure. The existing .env cannot be parsed as named assignments, so no paid vision calls have run.
- Animated responsive screens, English, Urdu and Hindi, speech with text fallback, and three example diagnoses are implemented. A real-phone camera and voice check remains.
- DNotify integration awaits confirmation of the provider and what Crop Doctor should send or receive. No DNotify requests are made.
- Public deployment and the live-photo demo depend on host access and a working named vision credential.
