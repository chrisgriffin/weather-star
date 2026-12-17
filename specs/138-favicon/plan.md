# Plan: A favicon from the retro logo

## Technical context

Vite serves `public/` at the site's root and rewrites root-relative links in `index.html` to the build's relative base. The logo is `app/logo.tsx` over `app/logo.module.css`, colored by the `broadcast-logo*` tokens.

## Design

- `public/favicon.svg`: a 32-unit square: the rim in `broadcast-logo`, the ring in `broadcast-logo-edge`, the box in a top-to-bottom gradient from `broadcast-logo-top` to `broadcast-logo-bottom`, and V and W as paths in `broadcast-logo-edge`, heavy and condensed like Roboto Condensed Black.
- `public/favicon.ico` and `public/apple-touch-icon.png`: rendered from the SVG in a headless browser; the 180px one over the rim's blue, so its corners are filled for a home screen's own rounding.
- `test-utils/favicon.test.ts`: the links, the colors against `tokens.css`, and the PNG sizes.

## Surfaces touched

- `index.html` — the three icon links.
- `docs/architecture.md` — `public/` holds the favicon.
- `docs/testing.md` — `test-utils/favicon.test.ts`.
