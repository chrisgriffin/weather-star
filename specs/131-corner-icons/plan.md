# Plan: Subtle icon buttons in the corner

## Technical context

Vite 8, React 19, TypeScript, CSS Modules, Vitest; stylesheets hold to the `--ws-*` tokens. Branches from #125's `125-background-music`, which adds the music button.

## Design

- `app/icons.tsx`: gear, play and pause on a 24-unit grid in `currentColor`, hidden from assistive technology.
- `app/corner-button.tsx` and `.module.css`: an icon-only button named by `aria-label` and `title`; bare, in `--ws-color-broadcast-text` at opacity 0.5 with a small drop shadow, full on hover or focus.
- `app/music-button.tsx`: a corner button with the play or pause icon.
- `app/settings-panel.tsx`: the opener is a corner button with the gear; the idle fade (`useAwake`, `IDLE_MS`, `data-idle`) is removed.

## Surfaces touched

- `README.md` — the Play/Pause icon beside the Settings gear.
- `docs/architecture.md` — `icons.tsx`, `corner-button.tsx`, the corner always in place.
- `docs/testing.md` — `app/corner-button.test.tsx`, the icon tests, the opener staying in sight.
