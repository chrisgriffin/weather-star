# Spec: Blank sky strip above the band and a double line on the bottom bar

## Overview

The broadcasts this app recalls leave a blank strip of sky across the top of the screen, above the orange band (rows 0 to 19 of the 360-line video, about 27 of our 480), and draw a black line over a white one along the top of the bottom bar. Our frame starts the band at the very top and draws no line on the bar.

## User scenarios

- A viewer sees a strip of sky above the band, with the logo box straddling the band's top edge, as in the broadcasts.
- A viewer sees the bottom bar set off by a black line over a white one.

## Functional requirements

- FR-1: The header leaves a blank strip of `stack.lg` above its band, across the full width; its logo, title and clock sit below the strip.
- FR-2: The bar's top edge is a `border.strong` line in `broadcast.ticker-edge` (black) over one in `broadcast.ticker-highlight` (white).

## Success criteria

- [x] The frame's header leaves a blank strip of sky above the band, across the full width; the band, logo, title and clock sit below it.
- [x] The bottom bar's top edge is a black line over a white line, each from its own semantic token.
- [x] **Runnable:** `npx vitest run test-utils/frame-look.test.ts components/broadcast-frame` passes, and fails on develop.
