# Plan: Let the viewer set the place, cycle the local forecast screens, and go back to a bitmap font

## Technical context

- Cut from #46's head (`492f7bf`): the frame, the icon and the Current Conditions screen are #45's and have not merged.
- Data stays in the browser: api.weather.gov for forecasts and alerts, and Open-Meteo's geocoding API (`geocoding-api.open-meteo.com/v1/search?countryCode=US`, free, keyless, CORS-enabled, matches a name or a ZIP) for the search. No backend, no key.

## Design

- **Place.** `app/weather/location.ts` keeps `DEFAULT_LOCATION` and `locationFromQuery`; `locationFromBrowser` loses its eight-second timer, since a late answer is now wanted; `resolveLocation` goes. New: `Place` (`name`, `latitude`, `longitude`), `savedPlace`/`savePlace` over `localStorage` (a blocked or corrupt store reads as none), and `searchPlaces`. `app/weather/use-location.ts` holds the order: address, then saved place, then default while the browser is asked.
- **Picker.** `app/location-picker.tsx`: a "Change location" button opening a search form (a labelled field, a Search button, the matches as buttons) and a "Use my location" button, in an `aside` outside the 640 by 480 screen so it never covers the broadcast.
- **Data.** `nws.ts` shares its point lookup and icon parsing. New: `loadLocalForecast` (the point's forecast periods plus `/alerts/active?point=` events, an alert failure leaving none), `extendedDays` (pure: the three daytime periods after today with the night before each) and `loadTravelForecast` (a fixed list of twelve cities, each one's failure its own).
- **Hook.** `use-current-conditions.ts` becomes `use-weather.ts`, `useWeather(load, refreshMs)`, the same reload-and-keep-last-good behaviour for any loader, returning to loading when the loader changes (a new place).
- **Screens.** `app/screens/local-forecast.tsx`, `extended-forecast.tsx`, `travel-forecast.tsx`, each a panel taking the state and, where it pages, a page number. Their loading and error text is one `screen-message.tsx`, which Current Conditions now uses too.
- **Cycle.** `app/use-screen-cycle.ts`: an index over the page count, advanced every ten seconds, stepped by the arrow keys. `app.tsx` builds the page list from the data and gives each its frame title.
- **Font.** Primitive `font-family.pixel` (VT323, monospace) replaces `font-family.condensed`; `font-family.broadcast` aliases it.

## Surfaces touched

- `index.html` and `.storybook/preview-head.html` — the VT323 link replaces Roboto Condensed, per the font coupling in `CLAUDE.md`.
- `README.md` — the screens, the location control.
- `docs/architecture.md` — the app's screens, cycle, location and data files, and the broadcast font.
- `docs/testing.md` — the new tests.
- No fleet-surface row applies: no workflow, trigger or cron, no required check name, no secret. Cost: per open page, two NWS calls and one alert call each half hour for the local forecast, and twenty-four for the travel cities; one geocoding call per search.
