# Plan: Blank sky strip above the band and a double line on the bottom bar

## Technical context

CSS only, in `components/broadcast-frame/broadcast-frame.module.css`, plus two semantic color tokens. jsdom computes no backgrounds or borders, so `test-utils/frame-look.test.ts` reads the stylesheet, as it already does for the panel.

## Design

- `.header`: `padding-block-start: stack.lg`; the band gradient is positioned `stack.lg` down and sized to the rest of the row, so the strip above shows the frame's sky.
- `.ticker`: `border-block-start` in `ticker-edge`, and an inset `box-shadow` one border wide in `ticker-highlight` just under it.

## Surfaces touched

- Tokens — `broadcast.ticker-edge` and `broadcast.ticker-highlight` added.
- `broadcast-frame.contract.json` — its comment names the strip and the bar's line, which stay stylesheet-only.
- `README.md` — the broadcast-frame row.
- `docs/testing.md` — the frame-look test's line.
