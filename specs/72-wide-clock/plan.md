# Plan: Header clock: wide letters

## Technical context

`components/broadcast-frame/broadcast-frame.module.css` styles the clock; `test-utils/frame-look.test.ts` reads it. Measured at 640 wide: the footage's "1:12:50 AM" spans x422 to x572 (15px a character); ours spanned x480 to x577 at the same cap height.

## Design

VT323 has no wide cut, so `.frame[data-tone="forecast"] .clock` gets `transform: scaleX(1.5)` with `transform-origin: right`. The transform leaves layout alone, so the right edge holds and the letters spread left over the band. Because it moves no layout, the half it adds on the left is reserved with `margin-inline-start: 5.5ch` (half the eleven-character "10:32:15 AM" in a monospaced face), so a long lead title such as "Jacksonville Beach" wraps short of the clock instead of running under it. The radar tone is left out because its slot holds the legend.

## Surfaces touched

- `components/broadcast-frame/broadcast-frame.contract.json` — none: the change binds no token and adds no prop or element; `npm run drift:verify` passes.
- `README.md` — the frame's row mentions the wide clock.
- `docs/testing.md` — the frame look test's description.
