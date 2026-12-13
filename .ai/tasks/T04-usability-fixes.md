# T04 · Fix the top problems found in user tests

**Owner:** Claude Code · **Time box:** 1.5 h

## Input
The "Top 3 problems found" list and the results table in `docs/TESTING.md`, filled in by Muhammad after the sessions.

## Goal
Fix the 3 problems that hurt users most, with the smallest changes, and record before and after.

## Steps
1. Read `docs/TESTING.md`. For each problem, propose the smallest fix in one or two lines, then **stop and wait for Muhammad's OK**.
2. Implement the approved fixes.
3. Add or update a test in `tests/smoke.spec.js` for each fix, where it can be tested automatically.
4. Add a "Changes after testing" section to `docs/TESTING.md`: problem → change → why.

## Must not change
- The order of category pages (people rely on positions)
- The privacy rules in `CLAUDE.md`

## Done when
- The 3 fixes are in, and `npm test` passes (give exact counts)
- `docs/TESTING.md` has the "Changes after testing" section

## Report
Use the report format in `CLAUDE.md`.
