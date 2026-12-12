# Spec: Open on a Local Forecast title card while the weather loads

## Overview

The broadcasts opened their local segment on a full-screen "Local Forecast" title card before the first data screen. The app opens on that card and holds it while the first conditions load, so the viewer sees the card instead of a "Loading…" line.

The card is original artwork in the spirit of the broadcast: a cloudy sky over a ridge and water, a warm arc across the lower left, a cool arc across the upper right, the placeholder logo, and "Local Forecast" in a silver serif.

## User scenarios

1. A viewer opens the app: the title card shows until the current conditions arrive, then the cycle starts on Current Conditions.
2. The conditions arrive in a fraction of a second: the card still holds about three seconds, so it reads as a card and not a flash.
3. A viewer chooses a new place: the card shows again while that place loads.
4. The conditions fail to load: the card gives way to the Current Conditions screen's error.

## Functional requirements

- FR1: The card is a level-one heading "Local Forecast", the placeholder logo, and a status line naming what is loading for screen readers.
- FR2: The app shows the card while the current conditions are loading or for at least `introMs` (default 3000 ms) after a load starts, whichever is longer.
- FR3: Every color and font on the card is a `--ws-*` semantic token; the scene is an inline SVG whose fills come from the stylesheet.
- FR4: The title font, Goudy Bookletter 1911, is a new `font-family.display` token, linked in `index.html` and `.storybook/preview-head.html`.

## Success criteria

- [ ] The app opens on the title card, with the heading "Local Forecast", until the current conditions load, then the cycle starts on Current Conditions.
- [ ] The card holds at least 3 seconds, so a fast load does not flash it.
- [ ] Choosing a new place shows the card again while that place loads.
- [ ] A failed load leaves the card for the Current Conditions screen's error.
- [ ] Every color and font on the card is a `--ws-*` token; `npm run verify` passes.
- [ ] **Runnable:** `npx vitest run app/screens/title-card.test.tsx app/app.test.tsx` exits 0.
