# Plan: Name the app VaporWeather 9000

## Design

Text changes, held by `test-utils/app-name.test.ts` and `app/app.test.tsx`. Stacked on #96's branch, whose logo it renames: `app.tsx`'s three logo parts become "Vapor", "Weather" and "9000", and `logo.module.css` sets "Weather" larger since it is shorter than "VaporWare". Past specs keep the old names as history.

## Surfaces touched

- `index.html` — the title.
- `README.md`, `CLAUDE.md` — headings.
- `docs/architecture.md`, `docs/releasing.md`, `docs/testing.md` — the name, and the logo's words.
