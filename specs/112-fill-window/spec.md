# Spec: The broadcast frame fills the window's shape

## Overview

In any window that is not 4:3, the screen keeps its 4:3 shape and leaves sky-colored bars at the sides, or at the top and bottom. The broadcast frame takes the window's own shape at the same scale, stretching its header, panels, ticker and radar to fill the window.

## Success criteria

- [ ] A 1920 by 1080 window shows the frame at 1920 by 1080 (853 by 480 design units at a 2.25 scale), with no bars.
- [ ] A 4:3 window shows the frame exactly as now, 640 by 480 design units; a tall window grows it downward the same way.
- [ ] Every screen (Current Conditions, Local, Extended, Travel, Radar) and the title card fill the wider frame with nothing clipped.
- [ ] **Runnable:** `npx vitest run app/stage.test.tsx components/broadcast-frame` passes.
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
