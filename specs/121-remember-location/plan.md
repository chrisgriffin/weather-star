# Plan: Remember the location once it is set, including the browser's

## Technical context

`app/weather/use-location.ts` picks the place: the address, then `savedPlace` (`weather-star:place` in `localStorage`), then the default, replaced by the browser's answer. Only a picked `Place` was saved, and "Use my location" cleared it.

## Design

- `savedPlace` returns a `Location`; a stored `name` is optional but must be a string when present. `savePlace` takes a `Location`.
- The load-time browser answer is saved and applied unless a choice was made first (`choices.current > 0`).
- `askBrowser` saves the browser's answer instead of clearing the saved place.

## Surfaces touched

- `README.md` — the order the place is picked in, and that the browser's position is kept.
- `docs/architecture.md` — `use-location.ts`'s order.
- `docs/testing.md` — the location tests.
