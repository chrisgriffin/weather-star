# Spec: The logo reads The VaporWare 101010

## Overview

The logo box on every screen and on the title card still reads "Your Logo Here". It should read "The VaporWare 101010", stacked as the era's channel logos set their names: a small "The", "VaporWare" large, and "101010" under it, flush left, in its own case.

## Functional requirements

- FR1: The app's logo is "The" over "VaporWare" over "101010", the first small, the second large.
- FR2: It keeps its own case, though both logo boxes set their text in capitals.

## Success criteria

- [ ] The logo box reads "The", "VaporWare" and "101010", stacked and not in capitals, on the screens and the title card.
- [ ] "VaporWare" fits on one line inside both boxes.
- [ ] **Runnable:** `npx vitest run app/app.test.tsx` passes, and fails on `develop`.
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
