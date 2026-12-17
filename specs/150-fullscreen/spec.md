# Spec: A Fullscreen button between Play/Pause and Settings

## Overview

A Fullscreen icon button sits between Play/Pause and the Settings gear. It puts the whole page in fullscreen and takes it out again, showing the standard expand icon, and the collapse icon while fullscreen.

## User scenarios

- A viewer presses Fullscreen and the page fills the screen; pressing it again, or Escape, leaves.
- On a browser without the Fullscreen API (an iPhone), no button is drawn.

## Functional requirements

- FR-1: A ghost icon button named "Fullscreen" sits between Play/Pause and Settings.
- FR-2: Pressing it requests fullscreen for the page; while fullscreen it is named "Exit fullscreen", shows the collapse icon, and pressing it exits.
- FR-3: It follows the page's fullscreen state, so leaving with Escape swaps it back.
- FR-4: With `document.fullscreenEnabled` false, nothing is drawn.

## Success criteria

- [ ] **Runnable:** `npx vitest run app/fullscreen` passes.
- [ ] A ghost icon button named "Fullscreen" sits between "Pause music"/"Play music" and "Settings", and pressing it asks the page for fullscreen (`app/fullscreen.test.tsx`, `app/app.test.tsx`).
- [ ] While fullscreen, it is named "Exit fullscreen", shows the collapse icon, and pressing it leaves fullscreen.
- [ ] With fullscreen unavailable, no button is drawn.
- [ ] In a headless screenshot of the build, the three icons sit on one line, evenly spaced.
