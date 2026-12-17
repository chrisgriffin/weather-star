# Plan: Settings: a Location field with the locate icon before it

- `app/icons.tsx`: `LocateIcon`, a ring, a center dot and four ticks on the 24-unit grid.
- `app/settings-panel.tsx`: the label reads "Location"; a `Button size="sm" variant="outline"` with `aria-label`/`title` "Use my location" and the icon comes before the input; the foot's `.actions` row goes. The form drops its own "Location" name, which would duplicate the label.
- `app/settings-panel.module.css`: `.search` is `auto 1fr auto`, stretched to one height; `.locate` is square.

## Surfaces touched

- `docs/testing.md` — the Settings panel's test line names the locate icon row.
- `README.md` — none: it names "Use my location", which is still the button's name.
