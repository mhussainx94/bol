# T03 · Accessibility audit

**Owner:** Claude Code, with Muhammad for the screen reader check · **Time box:** 1 h

## Goal
Show evidence that Bol meets WCAG 2.2 AA for its main screens, and fix what fails.

## Steps
1. Add `@axe-core/playwright` as a dev dependency (approved for this task only).
2. Add `tests/a11y.spec.js`. It runs axe on: the board (light), the board (night), Settings open, and Yes/No open. It fails on any `serious` or `critical` violation.
3. Fix the violations it finds, keeping the design and the colours from `css/tokens.css`.
4. Keyboard-only pass: Tab through everything. Check that focus is always visible, that Escape closes dialogs and Yes/No, and that nothing traps focus.
5. Muhammad: quick NVDA pass. Check that cards read their English name, the message bar announces new phrases, and the Settings labels make sense.
6. Update the checklist in `docs/DESIGN.md`.

## Must not change
- Colours, unless a contrast failure forces it (then update `docs/DESIGN.md`)

## Done when
- `npm test` passes, including the new a11y tests (give exact counts)
- No serious or critical axe violations

## Report
Use the report format in `CLAUDE.md`, and list each violation fixed.
