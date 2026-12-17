# Spec: Name the app VaporWeather 9000

## Overview

The app is named VaporSTAR 101010 in the browser tab and docs, and the logo (from #96) reads "The VaporWare 101010". Rename it VaporWeather 9000 everywhere a person reads it: the tab, the README, CLAUDE.md, the docs and the logo, which stacks "Vapor", "Weather" and "9000" the way #96 stacked its three parts. Identifiers tied to the repo keep `weather-star`, as in #92.

## Functional requirements

- FR1: `index.html`'s title, and the README's, CLAUDE.md's and the docs' name for the app, are "VaporWeather 9000".
- FR2: The logo is "Vapor" small, "Weather" large and "9000", stacked flush left in its own case.
- FR3: The package name, the fleet target and the saved-place key stay `weather-star`.

## Success criteria

- [ ] The browser tab reads "VaporWeather 9000".
- [ ] The README, CLAUDE.md, `docs/architecture.md` and `docs/releasing.md` call the app VaporWeather 9000.
- [ ] The logo reads "Vapor", "Weather" and "9000", stacked, with each part on one line in both boxes.
- [ ] **Runnable:** `npx vitest run test-utils/app-name.test.ts app/app.test.tsx` passes, and fails on `develop`.
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
