# Spec: "Extended Forecast" wraps: give the header title room for it

## Overview

"Extended Forecast" wraps onto a third line under the place's name. Reserving room for the stretched clock (#73) left the title 243.2px at a ten-character time and 233.6px at an eleven-character one ("10:32:15 AM"), and the line needs 244.8px in its 36px monospaced face. Narrow the header's gaps from 16px to 8px, which gives the title 249.6px at the widest time: enough for "Extended Forecast" on one line, still 8px clear of the clock, and starting at x160, where the broadcasts' title starts.

## User scenarios

- A viewer on the Extended Forecast sees the place's name over "Extended Forecast" on one line, at any time of day.

## Functional requirements

- FR1: The header's gap is `inline.sm` (8px).
- FR2: The title's room beside the clock at its widest time holds "Extended Forecast".

## Success criteria

- [ ] "Extended Forecast" sits on one line under the place's name.
- [ ] The title's widest box still ends before the stretched clock at its widest time.
- [ ] **Runnable:** `npx vitest run test-utils/frame-look.test.ts` passes, and its title-room test fails on `develop`.
- [ ] `npm run verify` exits 0.
