# Plan: Extended Forecast: three-line column edge

## Technical context

`app/screens/extended-forecast.module.css` draws the column; `test-utils/screen-look.test.ts` reads it. Measured from a frame of the footage (490 wide, scaled to 640): about 2px dark outside, 3px light, 2px dark navy inside.

## Design

- Tokens: primitive `color.periwinkle.200` and `border-width.3`; semantic `border.heavy`, `broadcast.day-edge` re-aliased to periwinkle, new `broadcast.day-edge-inner` (navy.900) and `broadcast.day-edge-outer` (black).
- `.day`: `border: border-heavy solid day-edge`, and a `box-shadow` of an inset 2px inner line and an outset 2px outer line, replacing the offset shadow.

## Surfaces touched

- `tokens/json/` — the new primitives and semantics.
- `docs/architecture.md` — the columns' edge described.
- `docs/testing.md` — the look test's description.
