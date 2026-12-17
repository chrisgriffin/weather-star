# Plan: Larger city labels on Local Radar

## Technical context

Vite 8, React 19, TypeScript, CSS Modules, Vitest; stylesheets hold to the `--ws-*` tokens.

## Design

- `app/screens/local-radar.module.css`: `.city` at `--ws-font-size-3xl`; `.icon` 56px.
- `app/radar/cities.ts`: `LABEL_FONT_PX` (30) and `LABEL_ICON_PX` (56) set the label box: a character is 0.4em of VT323, the height is the name's line over the icon, and the reading is "100°" plus its icon.
- `app/radar/cities.test.ts`: the new box sizes, and a test reading the stylesheet and tokens so the box and the CSS cannot drift apart.

## Surfaces touched

- `docs/architecture.md` — the labels' sizes.
- `docs/testing.md` — the new stylesheet check.
