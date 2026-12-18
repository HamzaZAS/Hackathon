# PRODUCT.md: what and why

## Problem
Small farmers lose crops to disease and pests, and many cannot reach an expert in time.
- Diseases spread fast. A few days of delay can cost a harvest.
- Experts and extension workers are far away or too busy to visit every farm.
- Online advice is long, in English, and hard to match to a real photo.
- Many farmers read little or prefer their local language and speech.

Crop Doctor gives fast, simple first advice from one phone photo. It does not replace an agriculture expert, and it says so on every result.

## Users and roles
There are no accounts or logins. Everyone uses the same flow.

| User | What they need |
|---|---|
| Small farmers | A quick answer from a phone photo, in a simple local language, with audio |
| Home and community gardeners | Easy, low-cost advice for vegetables and fruit plants |
| Extension workers and NGOs | A fast first check to decide which farms need a visit first |

## Core features
Must = needed for the demo. Should = add if time allows. Could = nice extra.

| ID | Feature | Priority |
|---|---|---|
| FR1 | Take a photo with the camera or pick one from the gallery | Must |
| FR2 | Check file type and size, shrink the photo to about 1024 px on the long side | Must |
| FR3 | Choose the answer language at the start, remember it on the device | Must |
| FR4 | Send photo and language to the backend, show a loading screen with progress text | Must |
| FR5 | Show crop, likely problem, confidence, what the AI sees, other possibilities | Must |
| FR6 | Show an action plan: low-cost steps, prevention, signs to see an expert | Must |
| FR7 | If the photo is not a plant, blurry, or confidence is low, ask for a better photo and show tips | Must |
| FR8 | Show a safety note on every result: ask a local agriculture officer before any chemical | Must |
| FR9 | Friendly messages for network, timeout and AI errors, with a retry button | Must |
| FR10 | Read the summary aloud with the device voice, text only if no voice exists | Should |
| FR11 | Demo mode with three built-in sample photos | Should |
| FR12 | Optional note box: "What else did you notice?" | Could |
| FR13 | Keep the last 5 results on the device | Could |
| FR14 | Share the result as text through the phone share menu | Could |

## User flow
1. Home: pick a language, read the privacy line, tap "Take photo" or "Choose photo".
2. Preview: see the photo, retake if needed, tap "Check my crop".
3. Loading: short messages such as "Looking at the leaf..." and "Writing advice...".
4. Result: crop, problem, confidence, what we see, action plan, safety note, Listen button.
5. Unclear photo: a friendly message and photo tips (daylight, one leaf, close and sharp).
6. Error: a plain message with a Retry button.

## v1 scope
- One complete flow: photo, diagnosis, advice, audio.
- English plus at least two local languages. Candidates are Urdu and Hindi. The team must confirm.
- Three to five crops common in our area for the demo.
- Honest handling of bad photos and unsure answers.
- A clear 90-second demo with real photos, and a backup video.

## Out of scope
- User accounts, login and a database
- Native Android or iOS apps
- Offline AI and training our own image model
- Chemical or pesticide dose tables. The app never gives doses.
- Live chat with human experts, GPS tracking and payments

## Success criteria
| Target | How we check |
|---|---|
| Full flow works on a real phone browser | Test on two different phones |
| At least 8 of 10 test photos get a sensible answer | Compare each answer with the known problem |
| A non-plant or blurry photo gets a polite retake request | Test with a desk photo and a blurry leaf |
| Result in about 15 seconds or less on normal mobile data | Time 10 requests. A target, not a promise |
| Every result shows the safety note | Visual check on all result screens |

## Content rules
- Short sentences and plain words, about grade 6 reading level.
- Always show confidence. Never name a problem the photo does not support.
- Photos are not stored by our server. They are sent to an AI service to get the answer. Say this on the home screen.

## Open decisions
- Which three to five crops, and which two local languages.
- Which Claude model and API credits.
- Who owns backend, frontend and testing.
- Where to deploy, and who holds the keys.
- What DNotify does in this product. The proposal does not mention it, so confirm the purpose before building it.
