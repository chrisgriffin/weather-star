# Spec: Extended Forecast: banded 8-bit gradient in each day column

## Overview

On the broadcasts, each Extended Forecast day column is a vertical gradient from a light blue at the top to a deep blue at the bottom, drawn in a few hard bands, so it reads as stripes. Ours was a flat panel color. Each column now draws eight hard bands.

## Functional requirements

- FR1: `.day` in `extended-forecast.module.css` is a `linear-gradient` of eight bands with hard stops, `color-mix` steps between two new semantic tokens, `color.broadcast.day-top` (`blue.600`) and `color.broadcast.day-bottom` (`blue.800`).

## Success criteria

- [ ] Each Extended Forecast day column is a light-to-deep blue gradient in hard-edged bands, not a smooth fade.
- [ ] The band colors come from `--ws-*` tokens; `npm run verify` passes.
- [ ] The yellow day names and white text hold 4.5:1 on every band.
- [ ] **Runnable:** `npx vitest run test-utils/banded-days.test.ts` exits 0.
