# Spec: Extended Forecast: three-line column edge like the broadcasts

## Overview

The Extended Forecast's day columns have a single blue line with a black drop shadow offset down and right. In the broadcast footage each column's edge has three parts: a dark outer line, a thick light-lavender line, then a thin dark navy line against the blue fill, the same on all four sides, with no offset shadow. Match that edge.

## User scenarios

- A viewer on the Extended Forecast sees each day framed by a light lavender line with a dark line either side of it, as in the broadcasts.

## Functional requirements

- FR1: `.day` has a 3px `broadcast.day-edge` border (a light periwinkle).
- FR2: Inside it, a 2px `broadcast.day-edge-inner` line (dark navy); outside it, a 2px `broadcast.day-edge-outer` line (black), both drawn on all four sides.
- FR3: No offset drop shadow.

## Success criteria

- [ ] Each day column's edge is a 2px dark outer line, a 3px light-lavender line and a 2px dark navy inner line, on all four sides, with no offset drop shadow.
- [ ] **Runnable:** `npx vitest run test-utils/screen-look.test.ts` passes, and its Extended Forecast test fails on `develop`.
- [ ] `npm run verify` exits 0.
