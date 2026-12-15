# Spec: Logo box in the era's cable-logo style

## Overview

The logo box doesn't look like the era's cable logos. Theirs is a blue rounded box with a white ring inside a thin blue rim, and the name in heavy condensed sans capitals, every line the same size, centered, filling the box. Set "VAPOR / WEATHER / 9000" that way in both logo boxes: the frame's and the title card's.

## Functional requirements

- FR1: Both logo boxes: blue fill, white border, a thin blue outline outside it, rounded corners.
- FR2: The name in `font-family.logo` (Archivo, 75% width) at `font-weight.black`, capitals, centered, every line one size.
- FR3: `index.html` and `.storybook/preview-head.html` load Archivo at 75% width and weight 900.

## Success criteria

- [ ] Both logo boxes are blue with a white ring inside a thin blue rim and rounded corners, and set "VAPOR", "WEATHER" and "9000" in Archivo Black at 75% width, capitals, centered, all one size.
- [ ] The typeface is a token, `font-family.logo`, loaded by the app's page and the Storybook.
- [ ] **Runnable:** `npx vitest run app/app.test.tsx components/broadcast-frame` passes, and fails on `develop`.
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
