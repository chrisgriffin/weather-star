# Plan: Current Conditions: pad the text off the panel's edges

## Technical context

`app/screens/current-conditions.module.css` laid the two columns out as separate grids of fixed 42px rows (7 × 42 = 294px) at the top of a panel 309px tall at 4:3, taller in a tall window, with no padding; the temperature, 48px, sat on the foot of its 42px row and so reached above the panel.

## Design

- `.conditions`: `grid-template-rows: repeat(7, minmax(0, 1fr))`, `box-sizing: border-box`, `padding-block: var(--ws-stack-lg) var(--ws-stack-md)`.
- `.now`, `.readings`: span all seven rows with `grid-template-rows: subgrid`; `.list` spans rows 2 to 7 the same way, so the rows are one set and Wind stays level with Pressure.
- `.gusts`: centered on row 7 like every other part, no longer `align-self: start`, which drifted off both neighbours once the rows stretched.
- `.temperature`: centered on its row, no longer `align-self: end`.

## Surfaces touched

- `docs/architecture.md` — the screen's rows and padding.
- `test-utils/screen-look.test.ts` — its Current Conditions check, which pinned the 42px pitch.
- `docs/testing.md` — that check's line.
