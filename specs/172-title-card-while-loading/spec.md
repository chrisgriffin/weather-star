# Spec: The title card shows for at least five seconds

## Overview

The title card holds for at least 4.5 seconds after a load starts, and longer while the current conditions are still loading. The minimum should be five seconds. A new place still puts the card up while it loads.

## Requirements

- FR1: The title card shows for at least five seconds, and for as long as the current conditions are loading.
- FR2: A new place puts the card up again and restarts the five seconds.

## Success criteria

- [ ] The first weather screen never shows before five seconds, and shows once the five seconds are up and the conditions are in.
- [ ] A new place still puts the title card up while it loads.
- [ ] **Runnable:** `npx vitest run app/intro.test.ts` passes, including a test that fails with the old 4.5 s hold.
