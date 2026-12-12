# Plan: Let the viewer set the place, cycle the local forecast screens, and go back to a bitmap font

## Design

- **Location.** `location.ts` keeps `locationFromQuery` and `locationFromBrowser` and adds `savedPlace`, `savePlace` (`localStorage`, every access in try/catch) and `searchPlaces` (Open-Meteo geocoding, `countryCode=US`; CORS checked: `access-control-allow-origin: *`). `resolveLocation` goes; `use-location.ts` holds the place as state instead, so a late browser answer can replace the default.
- **Loading.** `use-current-conditions.ts` becomes `use-load.ts`, generic over the loader and keyed on the place's coordinates, so a new place starts over.
- **Forecast.** `forecast.ts`: `loadForecast` (point → forecast periods, plus `/alerts/active?point=`; an alert failure is non-fatal), `extendedDays`, `TRAVEL_CITIES` and `loadTravel` (one city failing drops that city). `nws.ts` exports its point, JSON and icon helpers; `skyFromIcon` now ranks every condition in a two-part icon URL and keeps the most severe.
- **Screens and cycle.** `screens/local-forecast`, `extended-forecast` and `travel-forecast`, plus `status` (loading and error, shared with Current Conditions). `cycle.ts` is the timer and the arrow keys. `app.tsx` builds the pages from what has loaded.
- **Picker.** `location-picker.tsx`: an outline `Button` in the window's corner opens a small labeled dialog (`role="dialog"`, not modal) with the search form, the matches as buttons, a `role="status"` line, "Use my location" and "Close". It is in an `aside` landmark.
- **Font.** `font-family.pixel` (VT323) returns, and `font-family.broadcast` points at it.

## Surfaces touched

- `index.html` and `.storybook/preview-head.html` — the VT323 link replaces Roboto Condensed, per the font coupling in `CLAUDE.md`.
- `README.md` — the cycle, the arrow keys and how the place is chosen.
- `docs/architecture.md` — the cycle, the screens, the picker and the place order, and the bitmap font.
- `docs/testing.md` — the app test's walk through the cycle and picker; the new tests.
- No fleet-surface row applies: no workflow, trigger or cron, no required check name, no secret. Cost: a page now makes a forecast and an alerts call per ten minutes and sixteen travel calls per half hour, all to keyless public services.
