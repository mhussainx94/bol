# T07 · Replace emoji with an open AAC symbol set (stretch)

**Owner:** Claude Code · **Time box:** 2 h

## Why
Emoji look different on Windows, Android and iOS, and some (pain, washroom) are unclear. Symbol sets made for communication boards are clearer and look the same everywhere.

## Steps
1. Look at openly licensed AAC symbol sets, such as Mulberry Symbols and ARASAAC. **Check each licence** (commercial use, attribution, share-alike) and summarise. Stop for Muhammad's choice.
2. Download only the SVGs Bol needs into `assets/symbols/`, keeping the licence file and attribution.
3. In `js/vocab.js`, add a symbol file per phrase, keeping the emoji as a fallback. Render it as an `<img alt="">` (the card already has its name).
4. Add the new files to `SHELL` in `sw.js` and bump `VERSION`.
5. Credit the set in `README.md`.

## Must not change
- Phrase ids or the order of the categories

## Done when
- Every card shows its symbol, offline mode still works, and `npm test` passes (give exact counts)

## Report
Use the report format in `CLAUDE.md`, including the licence summary.
