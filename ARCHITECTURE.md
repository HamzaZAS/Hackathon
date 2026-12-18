# ARCHITECTURE.md: how it's built

One photo in, one structured answer out. No database in the MVP.

```
Phone browser (React)  --photo+language-->  FastAPI backend  --photo+rules-->  Claude API (vision)
   camera, language,   <--JSON result----   validates, holds   <--JSON answer--  reads photo, writes
   read-aloud voice                         keys, rate limits                      advice in language
                                            \--(server only)--> DNotify API
```

## Tech stack and why
| Layer | Choice | Why |
|---|---|---|
| Frontend | React, Vite, Tailwind CSS | Fast to build, works in any phone browser, no app store |
| Camera and upload | HTML file input with `capture`, canvas resize | No extra library, works on most phones |
| Backend | Python, FastAPI | One small endpoint, easy to read and fix |
| AI diagnosis | Claude API with image input, Anthropic SDK | One call reads the photo and writes the answer |
| Translation | Same Claude call | No second service, fewer things to break |
| Voice | Web Speech API (speech synthesis) | Free and built in. Text stays as fallback |
| Hosting | Vercel (frontend), Render (backend) | Public demo link in minutes |
| Secrets | `.env` locally, host environment variables in production | Keeps keys out of the browser and Git |

The Claude model name comes from `CLAUDE_MODEL` in `.env`. Check the current docs and hackathon credits before choosing.

## Data model
There is no database. Nothing is persisted on the server.

Request: `POST /api/diagnose`, multipart form.
- `image`: file, JPG, PNG or WebP
- `language`: text, for example `en`, `ur`, `hi`
- `note`: text, optional

Response, validated by a Pydantic model in `schemas.py`:
```json
{
  "is_plant_photo": true,
  "crop": "Tomato",
  "likely_problem": "Early blight",
  "confidence": "medium",
  "what_i_see": ["Brown spots with rings"],
  "other_possibilities": ["Septoria leaf spot"],
  "low_cost_actions": ["Remove infected leaves"],
  "prevention": ["Space plants for airflow"],
  "see_expert_if": ["Spots spread to fruit"],
  "retake_tips": [],
  "spoken_summary": "Short text for read-aloud"
}
```
- `confidence` is `low`, `medium` or `high`.
- All text fields come back in the chosen language.
- If the photo is unclear, `retake_tips` is filled and advice fields may be empty.

## API structure
| Endpoint | Purpose |
|---|---|
| `POST /api/diagnose` | Validate photo, call Claude, return the JSON above |
| `GET /api/health` | Liveness check for Render |

Errors return `{ "error": "<code>", "message": "<plain text>" }` with a matching HTTP status.
| Code | Status | When |
|---|---|---|
| `bad_file` | 400 | Wrong type or too large |
| `rate_limited` | 429 | Too many requests from one client |
| `ai_error` | 502 | Claude failed or returned invalid JSON twice |
| `vision_unavailable` | 503 | No vision credential. Also includes localized photo preparation tips in `tips`. |
| `timeout` | 504 | No answer in time |

## Auth and permissions
- No user accounts, no login, no roles.
- CORS allows only the deployed frontend origin and localhost.
- A basic per-IP rate limit protects API credits.
- API keys exist only on the server. The browser never sees them.

## Backend flow
1. Check content type and size. Re-check the image bytes, not just the header.
2. Build the prompt from `prompts/diagnose.md` and the chosen language.
3. Send one Claude call with one image. Ask for JSON only.
4. Validate against the Pydantic model. If invalid, retry once, then return `ai_error`.
5. Return the result. Discard the image from memory.

Prompt rules live in `prompts/diagnose.md`:
- Act as a careful crop health assistant for small farmers.
- Say what is visible first. Never name a problem the photo does not support.
- One likely problem, up to two others, and a confidence level.
- Only low-cost, low-risk actions. Never give chemical doses. For chemicals, say to ask a local agriculture officer.
- If the photo is not a plant, is blurry or has too little detail, set `retake_tips` and do not guess.
- Short sentences, plain words, chosen language, JSON only.

## DNotify integration
- The server reads the DNotifier app ID and app secret from `DNOTIFIER_APP_ID` and `DNOTIFY_API_KEY`. The SDK uses HTTP with history and logging disabled.
- When local vision abstains or is unavailable, classify the photo lighting locally and ask DNotifier AI to rank three approved photo tips. The request contains only the lighting category. Photos, notes, and personal data stay out of DNotifier requests.
- DNotifier needs AI access and a default model in AI Studio. If unavailable, the backend orders the same tips locally.
- The endpoint returns a 503 with those tips when vision is unavailable. Actual photo assessments use Claude when configured and local MobileNetV2 otherwise. Its 38 PlantVillage classes are a limited screening tool. The local route abstains on low scores, narrow margins, or inadequate image detail.

## Frontend structure and state
```
frontend/src/
  screens/     Home, Preview, Loading, Result, Unclear, Error
  components/  LanguagePicker, PhotoPicker, ConfidenceBadge, ActionList, SafetyNote, ListenButton
  lib/         api.js, resizeImage.js, speech.js, storage.js
  i18n/        en.json, ur.json, hi.json
```
- State is a simple screen machine: `home -> preview -> loading -> result | unclear | error`.
- Held in React state: selected photo, language, result, error.
- `localStorage` holds only the language and, if built, the last 5 results (FR13).
- `resizeImage.js` shrinks the long side to about 1024 px before upload.
- `speech.js` picks a voice for the language. If none exists, the Listen button is hidden and a text note appears.
- Urdu needs right-to-left layout. Set `dir` from the language.

## Environment variables
| Name | Used by |
|---|---|
| `ANTHROPIC_API_KEY` | Backend |
| `CLAUDE_MODEL` | Backend |
| `DNOTIFY_API_KEY` | Backend |
| `ALLOWED_ORIGIN` | Backend CORS |
| `VITE_API_URL` | Frontend, the backend URL only |

## Key decisions and trade-offs
| Decision | Gain | Cost |
|---|---|---|
| No database | Faster build, no photo storage, better privacy | No history or accounts |
| Translation inside the Claude call | One service, fewer failures | Language quality depends on the model, so check with a native speaker |
| Resize in the browser | Less data, lower cost, faster | Fine detail is lost on very small spots |
| Web Speech API for audio | Free, no extra service | Voices vary by phone, so text is always shown |
| Retry once on bad JSON | Fewer visible errors | Up to double latency on failures |
| Server-side rate limit only | Simple | Shared networks may hit limits sooner |
