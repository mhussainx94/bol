# Bol: project plan

**Goal:** show a working prototype in 2 days that lets a person who cannot speak or use their hands talk in Urdu, using only a small face movement.

**One line for the judges:** Bol turns any laptop or phone camera into a hands-free Urdu voice. Its users raise their eyebrows to choose what to say, and nothing they do leaves the device.

## How Bol meets each judging point

| What the judges look for | What Bol shows | Proof on the day |
|---|---|---|
| **A working prototype** (core feature works) | Face gesture → highlighted card → Urdu speech, all live in the browser | Live demo; works with Wi-Fi off; Space key and touch as backups |
| **Innovation first** | (1) Hands-free with the person's own movement (eyebrows, mouth or blink), calibrated in about 10 seconds, with no eye tracker or special hardware. (2) Two ways to talk: a full board, and an instant Yes/No mode that works with only one gesture. (3) Urdu-first, with Pakistani daily-life phrases and colour-coded categories. (4) Private and offline: the face model runs in the browser | Calibrate a judge, then answer a yes/no question with one eyebrow raise |
| **A real problem** | People who cannot speak and cannot use their hands: after a stroke, with ALS or cerebral palsy, after a spinal injury, or on a ventilator in intensive care. Census 2023 counts 2.58 million Pakistanis with communication difficulty | One slide with the persona and the census figure ([docs/PROBLEM.md](PROBLEM.md)) |
| **User-centred design** | Big cards, one colour per category, Urdu with Roman Urdu or English labels, adjustable speed and sensitivity, night mode, every colour pair passing WCAG AA, and tests with real people | System Usability Scale (SUS) score and tester quotes ([docs/TESTING.md](TESTING.md)); colour system ([docs/DESIGN.md](DESIGN.md)) |

## How it works (short)

```
Camera ─► MediaPipe face model (runs in the browser) ─► eyebrow / mouth / blink scores
       ─► gesture detector (threshold + hold time, calibrated per person) ─► "switch press"
Space key or touch ───────────────────────────────────────────────────────► "switch press"
       ─► scanner highlights a row, then a card ─► card chosen ─► Urdu voice + message bar
       ─► or Yes/No mode: press = yes, second gesture (or a double press) = no
```

Full detail: [docs/ARCHITECTURE.md](ARCHITECTURE.md).

## Project structure

```
bol/
├── index.html            App shell (markup only)
├── sw.js                 Offline cache (service worker)
├── css/tokens.css        Colour system: light + night, one colour set per category
├── css/app.css           Layout and components
├── js/main.js            Start-up: wires everything together, keyboard and gesture routing
├── js/vocab.js           All phrases (Urdu, Roman Urdu, English, speech fallback)
├── js/board.js           Tabs, cards, message bar, toolbar, Most used
├── js/scanner.js         Row-then-card switch scanning
├── js/face.js            Camera, MediaPipe, gesture detector, calibration
├── js/yesno.js           Yes/No quick-answer mode
├── js/speech.js          Urdu voice selection and speaking
├── js/settings.js        Settings, saving, theme
├── js/settings-ui.js     Settings dialog and calibration screens
├── js/usage.js           On-device phrase counts for Most used
├── js/sound.js           Scan clicks and the help alarm
├── tests/smoke.spec.js   11 browser tests (Playwright)
├── docs/                 This plan, problem, architecture, design, testing, demo
├── .ai/tasks/            Task contracts to hand to Claude Code
├── CLAUDE.md             Rules for Claude Code in this repo
└── vercel.json           Security headers for the deployed site
```

## Steps

Times are estimates. Tick each box when its "done when" is true.

### Already done (by Claude, 13 Dec)

- [x] **1. Project structure:** modules, configs, README and CLAUDE.md
- [x] **2. Core app:** board, switch scanning, face control, calibration, Urdu speech
- [x] **3. New colour system:** category colours, night mode, contrast checked
- [x] **4. Innovation features:** Yes/No mode (one or two gestures), Most used tab, offline support. **Done when:** all 11 browser tests pass (they did: 11 of 11)

### Day 1

- [ ] **0. Confirm the switch (15 min, Muhammad).** Tell your HCI instructor you are presenting Bol instead of Hamkhoon, and ask the NUTECH Disability & Accessibility Club whether Bol can be their project (5 extra marks). **Done when:** both say yes.
- [ ] **5. Run it on your laptop (45 min, Muhammad + Claude Code, [T01](../.ai/tasks/T01-run-and-verify.md)).** Open it in Edge, start face control, calibrate, pick the Urdu voice, and fill in the technical test table. **Done when:** 9 of 10 deliberate eyebrow raises register, with no more than 1 false press per minute at rest.
- [ ] **6. Publish (30 min, [T02](../.ai/tasks/T02-github-and-vercel.md)).** Create a GitHub repo with project files only, then deploy it to Vercel. **Done when:** face control works on the https link.
- [ ] **7. Check the vocabulary (30–60 min).** Show the phrases to a special-education teacher, a nurse or a caregiver, then add, remove or reword phrases in `js/vocab.js`. **Done when:** at least one of them has reviewed every category.
- [ ] **8. First user tests (1.5 h, [docs/TESTING.md](TESTING.md)).** Test with 3 or more people (target users if the club can arrange it, otherwise classmates who keep their hands still). Record time, errors, false presses and SUS. **Done when:** 3 sessions are written up.

### Day 2

- [ ] **9. Fix and polish (2 h, [T04](../.ai/tasks/T04-usability-fixes.md) + [T03](../.ai/tasks/T03-accessibility-audit.md)).** Fix the top 3 problems from testing, then run the accessibility audit. **Done when:** the fixes are in, tests still pass and axe reports no serious issues.
- [ ] **10. Slides (1 h).** Make 5 slides: problem and persona, Bol in one line, how it works, innovation and privacy, test results and next steps. Take the numbers from [PROBLEM.md](PROBLEM.md) and TESTING.md.
- [ ] **11. Demo practice (1 h, [docs/DEMO.md](DEMO.md)).** Record a 60-second backup video, then rehearse the 3-minute script 3 times. **Done when:** a full run takes under 3 minutes.
- [ ] **12. Morning check (15 min).** Run the DEMO.md checklist on the demo laptop.

### Only if time is left (stretch)

- [ ] [T05](../.ai/tasks/T05-enforce-csp.md): enforce the Content Security Policy (a security point to show judges)
- [ ] [T06](../.ai/tasks/T06-caregiver-sms-alert.md): Help button also texts a caregiver, reusing Hamkhoon's SMS code
- [ ] [T07](../.ai/tasks/T07-aac-symbols.md): replace emoji with an open AAC symbol set
- [ ] Record Punjabi and Pashto voice clips with native speakers

## Definition of done for the showcase

1. A first-time user goes from eyebrow raise to Urdu speech in under 15 seconds.
2. Yes/No works with a single gesture.
3. Bol works with Wi-Fi off on the demo laptop.
4. At least 3 test sessions are recorded, with SUS scores.
5. The 5 slides and the backup video are ready.

## Risks and fallbacks

| Risk | Fallback |
|---|---|
| Camera or lighting fails at the venue | Space key as the switch (also how real switch users work); touch; recalibrate near a lamp |
| No Urdu voice on the demo laptop | Use Microsoft Edge on Windows; Bol falls back to a Hindi voice, which sounds almost the same |
| Venue Wi-Fi is down | Open Bol online once beforehand and start face control once, so it is cached for offline use |
| False presses | Raise the sensitivity line or the hold time in Settings; recalibrate |
| Running out of time | Drop the stretch items; steps 5, 8 and 11 matter most |
