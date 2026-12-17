# Spec: Dev mode: step through and pause the screens

## Overview

When working on one screen, waiting for the ten-second cycle to come round to it, and watching it move on, slows testing. In development (`npm run dev`), show a small control bar in the window's corner to step back and forth through the screens, pause the cycle on the current one and resume it, and see which page is showing and its place in the cycle. A production build does not show it.

## User scenarios

- A developer runs `npm run dev`, presses Pause, and steps to the Local Radar with Next; it stays there until they resume.
- A viewer of the published site sees no controls.

## Functional requirements

- FR1: `useCycle` takes a `paused` flag; while paused, the page does not move on its own. It returns the page and a `step` function; the arrow keys and `step` both restart the wait.
- FR2: `DevControls` shows Previous screen, Pause/Resume and Next screen buttons and the page's place and key, "3/9 radar".
- FR3: `App` renders the controls when `dev` is true, by default `import.meta.env.DEV`, into `document.body` outside the scaled stage.

## Success criteria

- [ ] In development, a "Dev controls" bar steps to the previous and next screen and pauses and resumes the cycle; while paused, the screen stays put until stepped or resumed.
- [ ] The bar shows the page's place in the cycle and its key, "3/9 radar".
- [ ] A production build renders no dev controls.
- [ ] **Runnable:** `npx vitest run app/cycle.test.ts app/dev-controls.test.tsx app/app.test.tsx` passes, and its new tests fail on `develop`.
- [ ] `npm run verify` exits 0.
