# Spec: The title card's arcs, title and logo carry the broadcasts' shading

## Overview

The title card is the loading screen. Next to the broadcasts it is modeled on, its arcs are flat fills, its title has one thin shadow, and its logo box is a single blue. The broadcasts shaded all of them. This change adds that shading, using tokens only.

## User scenarios

- A viewer opens the app. On the title card, the warm arc shades from bright red-orange to dark rust at its edges. The cool arc runs from near-black at the top to light violet at the bottom. "Local Forecast" reads as raised silver, and the logo box is darker at the top than at the bottom.
- The same logo, with its shaded box, appears in every screen's header.

## Functional requirements

1. A radial gradient fills the warm arc. It is bright near the arc's inner curve and goes to rust at the outer edges.
2. A vertical linear gradient fills the cool arc with three stops: top, middle, and bottom.
3. The title's filter draws three 1px drop shadows in a gray edge color, then a soft black shadow.
4. The logo's background is a linear gradient from a dark blue at the top to a lighter blue at the bottom.
5. Each new color is a semantic `--ws-*` token aliased to a new or existing primitive.

## Success criteria

- [ ] The warm arc shades from a bright red-orange at its middle to a dark rust at its edges.
- [ ] The cool arc runs from near-black violet at the top to light violet at the bottom.
- [ ] Each arc casts a subtle soft shadow on the footage.
- [ ] The title reads as raised silver lettering: a stepped gray edge under a soft shadow.
- [ ] The logo's box shades from a dark blue at the top to a lighter blue at the bottom, on every screen.
- [ ] Every new color is a semantic `--ws-*` token aliased to a primitive.
- [ ] **Runnable:** `npx vitest run app/screens/title-card.test.tsx app/app.test.tsx` passes.
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
