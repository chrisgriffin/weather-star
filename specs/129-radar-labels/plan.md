# Plan: Larger city labels on Local Radar

## Technical context

Vite 8, React 19, TypeScript, CSS Modules, Vitest; stylesheets hold to the `--ws-*` tokens.

## Design

- `tokens/json`: a primitive `font-family.courier` (Courier Prime, then Courier New and Courier) and a semantic `font-family.map` aliasing it; `index.html` and `.storybook/preview-head.html` load Courier Prime 700.
- `app/screens/local-radar.module.css`: `.city` in `--ws-font-family-map`, bold, at `--ws-font-size-3xl`, tracked in by 0.06em; `.icon` 56px.
- `app/radar/cities.ts`: `LABEL_FONT_PX` (30), `LABEL_ICON_PX` (56) and `LABEL_TRACKING_EM` (-0.08) set the label box: a character is 0.6em of Courier less the tracking, the height is the name's line over the icon, and the reading is "100°" plus its icon.
- `app/radar/cities.test.ts`: the new box sizes, and a test reading the stylesheet and tokens so the box and the CSS cannot drift apart.

## Surfaces touched

- `index.html` and `.storybook/preview-head.html` — the Courier Prime font link (CLAUDE.md: a font family in the primitives).
- `app/weather/recorded/*.json` — made again with `npm run record:nws`, since fewer cities fit.

- `docs/architecture.md` — the labels' sizes.
- `docs/testing.md` — the new stylesheet check.
