# Spec: The loading screen comes on like a CRT television powering up

## Overview

When the app opens, the picture comes on the way an old CRT television did. A bright point stretches into a thin line across the tube, the line opens into the full picture, and the glare settles. It is part of the CRT effect ([#118](https://github.com/chrisgriffin/weather-star/issues/118)), so it is built on that branch, and the CRT effect setting turns it off too.

## User scenarios

- A viewer opens the app: the title card comes on from a point, to a line, to the full picture, before its warm arc sweeps in.
- A viewer turns the CRT effect back on in Settings: the picture powers on again.
- A viewer with the CRT effect off, or with reduced motion, sees the picture there at once.

## Functional requirements

1. While the CRT effect is on, the stage's picture wrapper carries `powerOn`, which runs a `power-on` animation from the picture's center:
   - 0%: `scale(0, 0.004)` at five times the brightness
   - 35%: the line spans the full width
   - 65%: the picture is full size, at double brightness
   - 100%: normal brightness
2. The animation lasts `duration.power-on` (700ms), which ends before `delay.sweep` (900ms).
3. The tube behind the picture (`.fit`) is black.
4. Under reduced motion the animation does not run.

## Success criteria

- [ ] On opening, the picture grows from a bright point to a thin line to the full screen, then its brightness settles, all before the title card's warm arc sweeps in.
- [ ] The animation plays when the CRT effect is turned on, and not when it is off.
- [ ] Under reduced motion the picture is simply there.
- [ ] Behind the picture as it opens, the tube is black.
- [ ] Every duration and color it uses is a semantic `--ws-*` token.
- [ ] **Runnable:** `npx vitest run app/stage.test.tsx` passes.
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
