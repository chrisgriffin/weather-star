# Plan: Close the Settings panel from an x at its top

## Design

- `app/icons.tsx`: `CloseIcon`, two crossed bars on the icons' 24-unit grid.
- `app/settings-panel.tsx`: the ghost `Button` first in the panel; the foot's Close button removed.
- `app/settings-panel.module.css`: `.close` absolute in the panel's top corner, at `inset-xs`.
- `app/settings-panel.test.tsx`: the x is first, named, closes the panel, sits in the corner, and is the only close button.

## Surfaces touched

- `docs/architecture.md` — the panel closes from the x or Escape.
- `docs/testing.md` — the close button's test.
