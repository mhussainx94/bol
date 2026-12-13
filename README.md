# Bol · بول

**A free Urdu communication board for people who cannot speak or use their hands.**
Choose phrases by touch, with a switch (the Space key), or hands-free with a face gesture such as raising your eyebrows, and Bol speaks them in Urdu. The face model runs in the browser, so no camera video leaves the device.

Built for the NUTECH HCI project "Technology for Persons with Special Abilities".

## Features

- **Face control:** raise your eyebrows, open your mouth or do a long blink. A 10-second calibration fits Bol to each person.
- **Switch scanning:** Bol highlights a row, then a card. One press chooses; a second gesture (or Enter) steps back.
- **Yes/No mode:** instant answers to caregivers' questions, with two gestures or just one (once = yes, twice = no).
- **Urdu speech:** uses an Urdu voice if the device has one, falling back to a Hindi voice or Roman Urdu.
- **Colour-coded categories:** Needs, Pain and body, Feelings, People, Quick replies, and a Most used tab that learns on the device.
- **Help button:** sounds an alarm and says "مدد کریں".
- **Night mode, larger cards, adjustable speed and sensitivity.**
- **Works offline** after the first visit.

## Run it

You need [Node.js](https://nodejs.org) 18 or later.

```bash
npm install
npm start            # open http://localhost:5173 (Microsoft Edge recommended for Urdu voices)
npm test             # 11 browser tests; run "npx playwright install chromium" once first
```

No Node? Run `python -m http.server 5173` in this folder instead. The camera only works on `localhost` or an `https://` address, not from a file opened directly.

## Use it

| To… | Do this |
|---|---|
| Choose a phrase | Tap a card, or press **Space** to start scanning, then Space again on the row and the card |
| Use your face | **Start face control**, then Settings → **Calibrate gestures**. Raise your eyebrows to move the highlight, open your mouth to choose |
| Answer yes or no | **Yes / No**: first gesture = yes, second gesture = no (keyboard: Y / N) |
| Call for help | The red **Help** button |
| Change speed, voice, colours | **Settings** |

## Privacy

- Camera frames are processed only in the browser and are never uploaded.
- Settings and phrase counts stay in this browser; Settings → **Clear phrase history** removes the counts.
- If the chosen voice is an online voice, the spoken text goes to that voice provider. The side panel says which kind of voice is in use.

## Project structure and docs

See [docs/PLAN.md](docs/PLAN.md) for the structure, the step-by-step plan and how Bol meets each judging point.
The other docs cover [the problem](docs/PROBLEM.md), [how it works](docs/ARCHITECTURE.md), [design decisions](docs/DESIGN.md), [testing with people](docs/TESTING.md) and [the demo script](docs/DEMO.md).
Tasks for Claude Code are in [.ai/tasks](.ai/tasks/).

## Credits

- Face tracking: [MediaPipe Face Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker) (Apache 2.0)
- Fonts: Atkinson Hyperlegible and Noto Nastaliq Urdu (SIL Open Font License)
- Symbols: system emoji (to be replaced with an open AAC symbol set, see T07)
