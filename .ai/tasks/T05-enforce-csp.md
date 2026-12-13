# T05 · Enforce the Content Security Policy (stretch)

**Owner:** Claude Code · **Time box:** 45 min · **Needs:** T02 done

## Goal
Turn the report-only Content Security Policy in `vercel.json` into an enforced one, without breaking face control. Security is a strong talking point: "Bol can't send your face anywhere, and the browser enforces that."

## Steps
1. Read the CSP console messages collected in T02, then open the deployed site, start face control and calibrate, collecting any new reports.
2. Adjust the policy so it allows only what Bol needs (Google Fonts, cdn.jsdelivr.net for MediaPipe, storage.googleapis.com for the model, `wasm-unsafe-eval`, `blob:` workers if MediaPipe needs them), and nothing else.
3. Rename the header from `Content-Security-Policy-Report-Only` to `Content-Security-Policy`. Deploy to a **preview** branch first.
4. On the preview, check face control, calibration, speech, Yes/No and offline mode.
5. Merge only if everything works.

## Must not change
- App behaviour

## Done when
- The preview and then production send an enforced `Content-Security-Policy`
- Face control and offline mode still work, and the console shows no CSP errors

## Report
Use the report format in `CLAUDE.md`. Include the final policy.
