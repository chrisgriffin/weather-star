# Spec: Header clock: wide letters that run over the band, as in the broadcasts

## Overview

The header clock's letters are narrower than the broadcasts': at the same height, the footage's clock sets about 15px per character and ours about 10px. Because the footage's clock is wider and keeps its right edge, it starts further left and runs over the slanted end of the orange band; ours stops short of it. Stretch the clock's letters to the footage's width, anchored at its right edge, so it overlaps the band the same way. The radar's legend, which sits in the clock's slot, is unchanged.

## User scenarios

- A viewer on any forecast screen sees a wide clock whose left end runs over the band's slanted end, as in the broadcasts.
- A viewer on the Local Radar sees the legend at its usual width.

## Functional requirements

- FR1: In the frame's `forecast` tone, `.clock` is scaled 1.5 times horizontally from its right edge.
- FR2: The `radar` tone's clock slot is not scaled.

## Success criteria

- [ ] On every forecast screen the clock's letters are 1.5 times as wide as before, its right edge unchanged, and it runs over the band's slanted end.
- [ ] The radar's legend is not stretched.
- [ ] **Runnable:** `npx vitest run test-utils/frame-look.test.ts` passes, and its clock test fails on `develop`.
- [ ] `npm run verify` exits 0.
