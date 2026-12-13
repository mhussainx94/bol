# Design decisions

Visual reference: the "Bol colour redesign" canvas on claude.ai (light board, night phone and colour-system sheet).

## Principles

1. **Pictures and speech first, text second.** Literacy is 60.65%, so every card has a symbol and speaks when chosen.
2. **One colour per category.** People learn "orange = needs" and find a phrase before reading it. Colour coding by category is a common practice on communication boards.
3. **Colour is never the only cue.** Every card keeps its picture, Urdu text and a second label, so colour-blind users lose nothing.
4. **One colour, one job.** Red is only for Help. Ink is for actions and the scan ring. The five tints are only for categories.
5. **Positions stay put.** Category pages never reorder, because people rely on remembering where a phrase is. Only the Most used tab adapts, and it updates only when it's opened.
6. **The user sets the pace.** Scan speed, sensitivity, hold time, card size and theme are all in Settings.

## Colours (from `css/tokens.css`)

| Category | Tint (card) | Line (border) | Deep (label) | Urdu text on card | Label on card | Border on white | Selected tab text |
|---|---|---|---|---|---|---|---|
| Needs | #FFF0E0 | #C2570A | #8A3A00 | 15.3:1 | 7.0:1 | 4.5:1 | 7.8:1 |
| Pain and body | #F1EBFF | #7048C9 | #4A2A96 | 14.7:1 | 8.8:1 | 6.1:1 | 10.2:1 |
| Feelings | #E7F0FF | #2A65CF | #17469E | 14.9:1 | 7.6:1 | 5.4:1 | 8.7:1 |
| People | #FFF5C7 | #9C7A00 | #5A4500 | 15.5:1 | 8.4:1 | 4.0:1 | 9.2:1 |
| Quick replies | #E2F5EA | #1D8049 | #0B5A31 | 15.0:1 | 7.3:1 | 5.0:1 | 8.3:1 |

Other key colours: ink #171A33, Help #C42B1C (white text 5.7:1), night ground #0E1020, night Help #D2372F (white text 4.9:1). In night mode every text pair is 6.9:1 or higher. WCAG AA needs 4.5:1 for text and 3:1 for borders and focus indicators.

**What changed from the first prototype:** white on the old coral Help button was 3.1:1 (failed). The coral scan ring disappeared on the coral Help button. Every card was the same pale lavender.

## Scanning highlight

- **Row:** dashed ink outline.
- **Item:** an ink ring with a white gap (white ring with a dark gap at night), plus a slight zoom. It shows on every category colour and on the red Help button.

## Type and sizes

- Latin text: **Atkinson Hyperlegible**, made by the Braille Institute for low-vision readers. Urdu: **Noto Nastaliq Urdu**.
- Body text is 17px, card Urdu text 20px (25px with larger cards), and no text is under 13px.
- Cards are at least 168px tall, and buttons and controls at least 44px.

## Accessibility checklist

- [x] Real `<button>` elements with accessible names; Urdu marked `lang="ur"`
- [x] Visible focus ring; skip link; works with keyboard only
- [x] Message bar announced to screen readers (`aria-live`)
- [x] Reduced-motion setting respected
- [x] No sideways scrolling at 390px wide (tested)
- [ ] Screen reader pass with NVDA ([T03](../.ai/tasks/T03-accessibility-audit.md))
- [ ] axe audit with no serious issues ([T03](../.ai/tasks/T03-accessibility-audit.md))
