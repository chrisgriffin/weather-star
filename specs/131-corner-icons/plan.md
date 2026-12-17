# Plan: Subtle icon buttons in the corner

## Technical context

Vite 8, React 19, TypeScript, CSS Modules, Vitest; stylesheets hold to the `--ws-*` tokens. Branches from #125's `125-background-music`, which adds the music button.

## Design

- `app/icons.tsx`: gear, play and pause on a 24-unit grid in `currentColor`, hidden from assistive technology.
- `components/button`: a `ghost` variant (bare, in the color around it, opacity 0.5, full on hover or focus) and an optional label, so an icon alone is named by `aria-label`; its contract, Code Connect and stories follow.
- `app/settings-panel.module.css`: the opener sets `--ws-color-broadcast-text` and a small drop shadow for the icons in it.
- `app/music-button.tsx`: a ghost `Button` with the play or pause icon.
- `app/settings-panel.tsx`: an x (`CloseIcon`) ghost `Button` at the panel's top closes it, replacing the Close button at its foot; the opener is a ghost `Button` with the gear; the idle fade (`useAwake`, `IDLE_MS`, `data-idle`) is removed.

## Surfaces touched

- `README.md` — the Play/Pause icon beside the Settings gear.
- `README.md` — the `button` row names the `ghost` variant.
- `docs/architecture.md` — `icons.tsx`, the ghost `Button`, the corner always in place.
- `docs/testing.md` — the ghost tests in `button.test.tsx`, the icon tests, the opener staying in sight.
