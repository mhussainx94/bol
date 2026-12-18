# Working on Bol with Claude Code

Bol is an Urdu communication board for people who cannot speak or use their hands, controlled by touch, the Space key or face gestures. It is a static web app: plain HTML, CSS and JavaScript ES modules, with no framework and no build step.

## Commands

```bash
npm install
npm start      # http://localhost:5173
npm test       # Playwright smoke tests (14)
```

## Where things live

- Phrases: `js/vocab.js` only. Ids come from the English text, so don't rename English text without a reason.
- Colours: `css/tokens.css` only. Never hard-code a colour in `app.css` or JS. Check contrast (4.5:1 for text, 3:1 for borders) for any new pair.
- Gesture logic: `js/face.js` (`detect`, `calibrate`). Scanning: `js/scanner.js`. Routing of presses: `js/main.js`.
- Docs: `docs/`. Task contracts: `.ai/tasks/`.

## Rules

1. Read the relevant files before changing anything. Make the smallest change that does the job.
2. **Privacy:** never send camera frames, face scores or chosen phrases to any server. Only these network requests are allowed: Google Fonts, the MediaPipe library on cdn.jsdelivr.net, and the face model on storage.googleapis.com.
3. **Accessibility:** every control is a real `<button>`, `<input>` or `<select>` with an accessible name. Touch targets are at least 44px, Urdu text has `lang="ur"`, and nothing relies on colour alone.
4. Keep category pages in a fixed order (users rely on positions). Only Most used may reorder.
5. Don't add dependencies or frameworks without asking.
6. When adding a JS file, add it to `SHELL` in `sw.js` and bump `VERSION`.
7. Run `npm test` before reporting. Never say a test passed unless you ran it, and give the exact counts.
8. Commit only project files (no `node_modules`, test output or personal files).

## Report format (end of every task)

```
## Changed
- file: what and why
## Verified
- command run → result (exact counts)
## Not done / risks
- …
## Next step
- …
```
