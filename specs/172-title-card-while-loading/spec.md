# Spec: The title card holds for 4.5 seconds after the weather is ready

## Overview

The title card holds for at least 4.5 seconds, so on a slow phone connection the first weather screen waits until about 5.8 s although the data is in at about 2.4 s. The card should show only while the current conditions load. This replaces the hold set in #50 and lengthened in #102.

## Requirements

- FR1: The title card is up while the current conditions load, and gives way the moment they are in.
- FR2: A new place puts the card up again while it loads.

## Success criteria

- [ ] The first weather screen shows as soon as the current conditions are in, with no minimum time on the title card.
- [ ] A new place still puts the title card up while it loads.
- [ ] **Runnable:** `npx vitest run app/app.test.tsx` passes, including a test that fails while the card holds past the load.
