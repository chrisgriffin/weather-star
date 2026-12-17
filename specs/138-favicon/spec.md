# Spec: A favicon from the retro logo, VW in its blue box

## Overview

The site has no favicon. Add one drawn from the app's retro logo: the blue box lit from below, its white ring inside a thin blue rim, and "VW" in heavy condensed white capitals, legible at a tab's 16px and usable as a home-screen icon.

## Functional requirements

1. `public/favicon.svg` draws the box, ring and rim in the logo tokens' colors, with V and W as shapes, so no font has to load.
2. `public/favicon.ico` (32px) and `public/apple-touch-icon.png` (180px, full-bleed) are rendered from it.
3. `index.html` links all three.

## Success criteria

- [ ] **Runnable:** `npx vitest run test-utils/favicon` passes.
- [ ] `index.html` links an SVG favicon, plus PNG fallbacks for browsers and home screens that need them.
- [ ] The icon shows "VW" in the logo's blue box, white ring and blue rim, in the logo's token colors.
