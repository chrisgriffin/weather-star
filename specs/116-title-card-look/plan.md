# Plan: The title card's arcs, title and logo carry the broadcasts' shading

## Technical context

The title card (`app/screens/title-card.tsx` and its module CSS) draws its arcs as SVG paths, with gradient stops colored by CSS classes. The logo is a single shared `app/logo.tsx` styled by `app/logo.module.css`. The colors are measured from a frame of the broadcasts and pushed brighter, to undo the tape's fading.

## Design

- Primitives: `red.800` (rust), `vermilion.500`, and `violet.400`, `violet.900` and `violet.950`.
- Semantics under `color.broadcast`:
  - `scene-arc-warm` now aliases `vermilion.500`.
  - `scene-arc-cool` now aliases `violet.400`.
  - New: `scene-arc-warm-edge`, `scene-arc-cool-top`, `scene-arc-cool-mid`, `title-card-edge`, `logo-top`, `logo-bottom`.
- Gradients:
  - Warm arc: `<radialGradient id="title-card-warm">` with stops at 0, 0.3 and 1.
  - Cool arc: `title-card-cool` runs top to bottom with three stops.
- Arcs: `filter: drop-shadow(0 0 12px scene-arc-shadow)` on both, a new semantic over `shade.500`, black at 65% (the first primitive with alpha).
- Title: chained `drop-shadow`s, three of 1px each, then a soft 3px 4px 3px shadow.
- Logo: `background: linear-gradient(to bottom, logo-top, logo-bottom)`. The rim stays `broadcast-logo`.

## Surfaces touched

- `docs/architecture.md`: the title card's and the logo's descriptions.
- `docs/testing.md`: the title card test's line.
- `public/og-image.png` — the title card screenshot, retaken at 1200 by 630 with the new shading.
