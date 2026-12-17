# Spec: Travel Forecast: smooth blue fade, not hard bands

## Overview

The Travel Forecast's blue background is drawn as seven hard bands. In the broadcast footage it is a smooth fade: dark navy at the top, lighter blue in the middle, dark navy again at the bottom, changing by about one step per row with no plateaus. Draw it as a smooth fade.

## User scenarios

- A viewer on the Travel Forecast sees the blue lighten smoothly toward the middle of the screen and darken toward the top and bottom, as in the broadcasts.

## Functional requirements

- FR1: `.travel`'s background is a linear gradient from `broadcast.travel-edge` to `broadcast.travel-middle` to `broadcast.travel-edge`, with no hard stops.

## Success criteria

- [ ] The Travel Forecast's background fades smoothly from the edge color to the middle color at half height and back, with no hard stops.
- [ ] **Runnable:** `npx vitest run test-utils/screen-look.test.ts` passes, and its Travel Forecast test fails on `develop`.
- [ ] `npm run verify` exits 0.
