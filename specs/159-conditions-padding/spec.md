# Spec: Current Conditions: pad the text off the panel's edges

## Overview

On Current Conditions the readings sit at the very top of the panel: measured at 1280×960 in the screen's own pixels, the temperature pokes 6px above the panel, the place name is 6px from its top and the last reading 21px from its bottom, and a tall window leaves 150px empty at the foot. The screen gets padding at the panel's top and bottom, and its seven rows fill the space between, so the text sits clear of the panel's edges at any window shape.

## User scenarios

- A viewer watching Current Conditions sees the temperature and the place name clear of the panel's top edge, and the last reading as far from its foot.
- A viewer in a tall window sees the rows spread down the panel rather than bunched at its top.

## Functional requirements

- **FR-1** The screen pads the panel `stack-lg` at its top (more, since the temperature reaches above its row) and `stack-md` at its foot.
- **FR-2** Both columns share seven rows (subgrid) that fill the panel between the padding, so Wind stays level with Pressure at any height.
- **FR-3** The temperature is centered on its row.

## Success criteria

- [ ] **Runnable:** `npx vitest run test-utils/screen-look app/screens/current-conditions` passes.
- [ ] The screen pads the panel's top by `stack-lg` and its bottom by `stack-md`, and both columns share seven rows that fill the panel between them (`test-utils/screen-look.test.ts`).
- [ ] Measured in a headless browser at 1280×960, 1600×900 and 1000×1000: the temperature's top and the last reading's bottom are each at least 16 screen pixels inside the panel, and Wind stays level with Pressure.
