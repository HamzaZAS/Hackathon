# DESIGN.md: how it looks

## Status: provisional
The reference page (BBC StoryWorks, "Nature on the Board") could not be fetched, so its real colors, fonts and animations are NOT recorded here. Every value below is a provisional nature-themed default. Impeccable should replace them once the reference values are filled in below. Never invent reference values.

## Reference extraction (to fill in)
Open the reference page in a browser, then copy values from DevTools (Elements, Computed, and the Animations panel). Or share screenshots or the saved page.
| Item | Reference value |
|---|---|
| Background and text colors | TODO |
| Accent colors | TODO |
| Heading and body fonts, sizes, weights | TODO |
| Hero treatment (full-bleed image, overlay) | TODO |
| Scroll animations (type, duration, easing) | TODO |
| Layout and spacing rhythm | TODO |

## Direction
An immersive, editorial, nature-first feel adapted to a utility app. Calm and trustworthy, readable in bright sunlight, and usable at 360 px wide.

## Colors (provisional)
| Token | Hex | Use |
|---|---|---|
| `ink` | #14231A | Body text |
| `cream` | #F7F5EE | Page background |
| `leaf` | #2F7D32 | Primary buttons, links |
| `moss` | #1F5A2A | Headings, pressed state |
| `soil` | #6B4F2A | Secondary accents |
| `sun` | #F2B705 | Highlights only, never text |
| `warn` | #B45309 | Medium confidence, safety note |
| `danger` | #B42318 | Errors, low confidence |

White text on `leaf` is about 5:1. Keep all text at 4.5:1 or better.

## Typography
- Body: Noto Sans or the system sans stack. Base size 18 px, line height 1.5.
- Headings: a readable serif for the editorial feel. Sizes 32, 24, 20.
- Urdu: Noto Naskh Arabic, right-to-left, at least 20 px.
- Short lines. No text below 16 px.

## Spacing and layout
- 4 px scale: 4, 8, 12, 16, 24, 32, 48.
- Page padding 16 px. Content max width 480 px, centered.
- Tap targets at least 48 px tall. 12 px gap between buttons.
- One column only. Cards use 16 px radius.

## Motion (provisional, replace with reference)
- Reveal on scroll: fade and rise 12 px, 400 ms, ease-out.
- Loading: a gently swaying leaf plus rotating progress text.
- Result sections appear in sequence, 80 ms apart.
- Respect `prefers-reduced-motion`: turn all motion off.
- Never block input with an animation. Keep each one under 600 ms.

## Components
- Language picker: large chips, one selected, saved on the device.
- Photo buttons: two big buttons, "Take photo" and "Choose photo", each with an icon and a text label.
- Preview card: photo, Retake, "Check my crop".
- Loading view: leaf animation and progress text.
- Result card: crop, problem, confidence badge, then sections.
- Confidence badge: icon plus the word Low, Medium or High. Never color alone.
- Action list: "Try now", "Prevent it", "See an expert if", as short checklists.
- Safety note: always visible, `warn` tint, never collapsed.
- Listen button: large, with a text label. Hidden if no voice, with a text note.
- Error banner: plain message and a Retry button.

## Tone
Warm, plain and respectful. Short sentences. Say "we are not sure" when unsure. Never blame the farmer for a bad photo.

## Patterns
- Low confidence shows "See an expert if" first.
- Show "What we see" so the farmer can judge the match.
- Every icon has a text label.
- Photo tips use simple icons: daylight, one leaf, close and sharp.

## Anti-patterns
- Tiny tap targets or text under 16 px.
- Color-only meaning.
- Blank screens, spinners with no text, or dead ends after an error.
- Heavy parallax, autoplay video or large downloads on mobile data.
- Dose numbers or chemical brand names.
- Jargon, long paragraphs, hidden safety notes.

## Implemented direction
- Reference reviewed: BBC StoryWorks, [Nature on the board](https://www.bbc.com/storyworks/specials/purchasing-powers/nature-on-the-board/). Crop Doctor uses its nature-led storytelling and large editorial typography as inspiration. The colors and spacing below belong to Crop Doctor.
- The hero uses CSS-drawn leaves, a brief swaying motion, and a forest-green backdrop. No decorative photos ship with the interface.
- Laptop layout: hero and upload panel sit side by side above the photo guide. Phone layout: a single column with full-width upload buttons. Diagnosis screens stay in a centered reading column.
- Motion stops within five seconds and respects reduced-motion preferences. Results reveal in sequence without delaying access to any controls.
- The three example results use authored sample content. Live photos appear only in the preview and the corresponding assessment.

### Illustrated landing story

The sunflower curtain plays once on entry. Chapters use peach, sage, terracotta and periwinkle paper with cobalt display lettering. In the meadow, the rabbit, bird and bee move as the reader scrolls, with an entrance animation on browsers without scroll timelines. The upload chapter and photo preview share the illustrations and palette. Reduced motion keeps every chapter and photo action available with static artwork.
