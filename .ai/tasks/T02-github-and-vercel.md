# T02 · GitHub repo and Vercel deployment

**Owner:** Claude Code (Muhammad approves the push) · **Time box:** 30 min

## Goal
Bol lives in a clean public GitHub repo and is deployed on Vercel over https, so the camera works on any device.

## Steps
1. Check `.gitignore` covers `node_modules/`, test output and `.env*`.
2. `git init`. Stage project files only and show Muhammad `git status` before the first commit. Commit with the message "Bol prototype: board, face control, Yes/No mode, offline".
3. Create the repo `mhussainx94/bol` (ask before creating it, and confirm the name), then push.
4. Import the repo in Vercel as a static site: no build command, and the output directory is the repo root.
5. Open the deployed link in Edge and check: page loads; face control starts; `vercel.json` headers are present (`curl -I <url>`).
6. Open the browser console and copy any Content Security Policy report messages into the report for T05.

## Must not change
- App code, except what is needed to deploy

## Done when
- The repo is public and contains no `node_modules` or personal files
- Face control works on the https Vercel link
- The headers show `Permissions-Policy` and `Content-Security-Policy-Report-Only`

## Report
Use the report format in `CLAUDE.md`. Include the repo URL, the Vercel URL and the CSP console messages.
