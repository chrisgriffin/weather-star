# Spec: A screen that throws blanks the whole app: show "Weather unavailable" instead

## Overview

Any error while a screen renders unmounts the whole app and leaves a white page (#84). Catch it at the stage: show the title card with "Weather unavailable" in place of the screens, keep the place picker working, and try the screens again when the data reloads or the place changes.

## User scenarios

- A viewer whose data trips a bug sees the title card saying the weather is unavailable, not a white page, and can still change the place.
- When the data next reloads, the screens come back if the bug no longer trips.

## Functional requirements

- FR1: `ScreenGuard` catches a render error below it, logs it, and shows its fallback.
- FR2: It renders its children again when any of its reset keys changes.
- FR3: `App` wraps the rotation in it, with the title card as the fallback and the place and every load's state as the reset keys. The place picker sits outside it.

## Success criteria

- [ ] When a screen throws while rendering, the stage shows the title card with "Weather unavailable" and the "Change location" control stays.
- [ ] When the data reloads or the place changes, the screens are tried again.
- [ ] **Runnable:** `npx vitest run app/screen-guard.test.tsx app/app.test.tsx` passes, and its new tests fail on `develop`.
- [ ] `npm run verify` exits 0.
