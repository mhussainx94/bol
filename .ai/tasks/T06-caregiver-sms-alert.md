# T06 · Help button texts a caregiver (stretch)

**Owner:** Claude Code · **Time box:** 2 h · **Only if Day 2 work is done**

## Goal
When the user presses Help, Bol also sends an SMS to one caregiver number, reusing the SMS sending approach from the Hamkhoon project (github.com/mhussainx94/hamkhoon).

## Design rules
- **Opt-in:** off by default. The caregiver's number is entered in Settings and stored only in this browser.
- **Minimal data:** the SMS says only "Bol: help requested at HH:MM". It contains no health details and no phrase history.
- Bol must still work, and the alarm must still sound, if sending fails or the device is offline. Show "Text not sent" when that happens.
- Any server or API key stays out of the browser. If Hamkhoon uses a server-side gateway, add a tiny Vercel serverless function with rate limiting (at most 3 texts per 10 minutes), with the key in Vercel environment variables.

## Steps
1. Read the Hamkhoon repo's SMS code and **summarise the options before writing any code**. Stop for Muhammad's choice.
2. Implement the chosen option behind a Settings toggle.
3. Add a test that mocks the network call and checks the message text and the rate limit.

## Must not change
- The Help alarm and speech, which must work with no network

## Done when
- With the toggle on, pressing Help on the deployed site texts a test number once
- `npm test` passes (give exact counts)

## Report
Use the report format in `CLAUDE.md`.
