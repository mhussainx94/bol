# T01 · Run Bol on the demo laptop and check face control

**Owner:** Muhammad at the laptop, with Claude Code for setup and fixes · **Time box:** 45 min

## Goal
Bol runs locally on the demo laptop, and face control is proven to work there.

## Steps
1. Claude Code: run `npm install`, then `npx playwright install chromium`, then `npm test`, and report the exact pass and fail counts.
2. Claude Code: run `npm start`.
3. Muhammad: open http://localhost:5173 in **Microsoft Edge**.
4. Muhammad: Settings → Voice → choose an Urdu (Pakistan) voice → **Test voice**.
5. Muhammad: **Start face control** → allow the camera → Settings → **Calibrate gestures**.
6. Muhammad: fill in the "Technical checks for face control" table in `docs/TESTING.md`.
7. Muhammad: turn Wi-Fi off, reload, and check that cards and face control still work.

## May change
- Default thresholds or hold times in `js/settings.js`, only if the table shows a clear need
- `docs/TESTING.md` (results)

## Must not change
- Vocabulary, colours, file structure

## Done when
- `npm test`: 11 passed
- At least 9 of 10 deliberate raises register in normal light, with no more than 1 false press per minute at rest
- Works offline after one online visit

## Report
Use the report format in `CLAUDE.md`, and paste the filled-in technical table.
