# Plan: Extended Forecast: banded 8-bit gradient in each day column

## Design

- Two semantic tokens, `color.broadcast.day-top` and `day-bottom`, aliasing existing primitives.
- `.day` background: eight bands, each `start% end%` so the browser never blends between them; the middle six are `color-mix(in srgb, day-bottom N%, day-top)`.
- `test-utils/banded-days.test.ts` reads the stylesheet, since jsdom draws no gradients.

## Surfaces touched

- `docs/testing.md` — the new test.
- No fleet-surface row applies: no workflow, check name, secret or network call.
