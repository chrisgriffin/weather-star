# Spec: Name the app VaporSTAR 101010

## Overview

The app is called by its repo's name, "weather-star", which echoes the name of the real systems that drew the broadcasts it recalls. Give it its own name, VaporSTAR 101010, everywhere a person reads it: the browser tab, the README, CLAUDE.md and the docs. Identifiers tied to the repo keep `weather-star`: the fleet target, the package name the release workflow reads, and the key the chosen place is saved under, so no one's saved place is lost.

## Functional requirements

- FR1: `index.html`'s title is "VaporSTAR 101010".
- FR2: The README's and CLAUDE.md's headings, and the opening of `docs/architecture.md` and `docs/releasing.md`, name the app VaporSTAR 101010, noting the repo is `weather-star`.
- FR3: `package.json`'s name, `claude-mention.yml`'s target and the saved-place key stay `weather-star`.

## Success criteria

- [ ] The browser tab reads "VaporSTAR 101010".
- [ ] The README, CLAUDE.md, `docs/architecture.md` and `docs/releasing.md` call the app VaporSTAR 101010.
- [ ] The fleet target, the package name and the saved-place key are unchanged.
- [ ] **Runnable:** `npx vitest run test-utils/app-name.test.ts` passes, and fails on `develop`.
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
