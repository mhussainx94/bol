# How Bol works

Bol is a static web app: plain HTML, CSS and JavaScript modules, with no framework, build step or server code. Any static host serves it (localhost, Vercel). The camera needs a secure page (`https://` or `localhost`).

## Flow

```
                    ┌──────────────────────────── browser (this device only) ───────────────────────────┐
 Camera ──frames──► │ face.js: MediaPipe Face Landmarker ──► 52 face scores ──► 3 gesture scores         │
                    │            (model files from CDN once, then cached)        brows / mouth / blink   │
                    │                                                              │                     │
                    │ gesture detector: score ≥ threshold for hold time, cooldown, re-arm                │
                    │                                                              ▼                     │
 Space / Enter ───► │ main.js routes the "switch press"                                                   │
 Touch / click ───► │   ├─ board view: scanner.js (row → card) ─► board.js chooses ─► speech.js speaks   │
                    │   └─ Yes/No view: yesno.js answers yes or no ─► speech.js speaks                   │
                    │ settings.js + usage.js save settings and phrase counts in localStorage             │
                    └────────────────────────────────────────────────────────────────────────────────────┘
```

## Modules

| File | Job |
|---|---|
| `js/main.js` | Start-up; routes keyboard and gesture presses; camera status; meters |
| `js/vocab.js` | All phrases. Each phrase is `[symbol, Urdu, Roman Urdu, English, Hindi-script]`; its id comes from the English text |
| `js/board.js` | Renders tabs, cards and the message bar; toolbar actions; Most used; rows for scanning |
| `js/scanner.js` | Row-then-item scanning with one switch; a second switch steps back |
| `js/face.js` | Camera, MediaPipe, gesture detector, calibration |
| `js/yesno.js` | Yes/No mode with two gestures, or one gesture (once = yes, twice = no) |
| `js/speech.js` | Picks a voice: Urdu, then Hindi (reads the Hindi-script text), then Roman Urdu |
| `js/settings.js` | Defaults, saving, theme; `GESTURES` names |
| `js/settings-ui.js` | Settings dialog and calibration screens |
| `js/usage.js` | On-device counts for Most used |
| `js/sound.js` | Scan clicks and the help alarm |
| `sw.js` | Offline cache |

## Gesture detection

MediaPipe gives a score from 0 to 1 for each face movement ("blendshape"). Bol uses:

- **Eyebrows:** average of `browInnerUp`, `browOuterUpLeft`, `browOuterUpRight`
- **Mouth:** `jawOpen`
- **Blink:** the lower of `eyeBlinkLeft` and `eyeBlinkRight` (both eyes closed)

A gesture fires when its score stays at or above its **threshold** for its **hold time** (200 ms for eyebrows and mouth, 600 ms for blink, so normal blinks don't count). After it fires:

- it cannot fire again until the score drops below 70% of the threshold (**re-arm**);
- no gesture can fire within 450 ms (**cooldown**);
- every other gesture that is also raised is disarmed, so one movement gives one press.

**Calibration** records 2.5 seconds of the relaxed face, then 2.5 seconds of each gesture. It sets each threshold halfway between the resting average and the 90th-percentile gesture score. If the difference is under 0.08, the movement is too small and the old threshold is kept.

## Switch scanning

Rows are: toolbar, category tabs, then the cards row by row. One press enters the highlighted row, and the next press chooses the highlighted item. After two passes through a row with no choice, scanning goes back to rows. Choosing a tab restarts at the first row of cards, and choosing anything else restarts at the toolbar. The step time is set in Settings (0.6–4 s).

## Yes/No mode

- **Two gestures** (default: eyebrows = yes, mouth = no): each answers at once.
- **One gesture**: the first press starts a 1.6-second window. A second press in the window means **no**; if none comes, the answer is **yes**.
- Keyboard: Space = switch 1, Enter = switch 2, Y and N answer directly. The last 6 answers are shown with times, for nurses.

## Data and privacy

| Data | Where it lives |
|---|---|
| Camera frames | Only in browser memory, processed by the in-browser model; never uploaded |
| Settings (`bol-settings-v1`) | This browser's localStorage |
| Phrase counts (`bol-usage-v1`) | This browser's localStorage; cleared from Settings |
| Spoken text | Sent to the voice provider only if the chosen voice is an online voice; the side panel says which |

The only network requests are for Google Fonts, the MediaPipe library (jsDelivr) and the face model (Google storage), all cached after the first load. `vercel.json` adds security headers and a report-only Content Security Policy ([T05](../.ai/tasks/T05-enforce-csp.md) enforces it).

## Offline

`sw.js` caches the app's own files at install. It uses network-first for its own files, so updates show at once, and cache-first for fonts, MediaPipe and the model. To work fully offline, open Bol once online and start face control once.

## Known limits

- Face tracking needs reasonable light and a mostly frontal face. Strong backlight or heavy movement lowers accuracy.
- Urdu speech depends on the device's voices. Edge on Windows has online Urdu voices; offline, speech uses whatever local voice exists.
- Phrases are fixed in `js/vocab.js`, so users cannot add their own phrases in the app yet.
- Emoji symbols look different on each operating system ([T07](../.ai/tasks/T07-aac-symbols.md)).
