# Plan: Local Radar: live radar loop over a regional map, with nearby cities' icons and temperatures

## Design

- Radar: Iowa State Mesonet's NEXRAD base reflectivity tiles, keyless, `Access-Control-Allow-Origin: *` (checked), with `-m10m` to `-m50m` frames. Map and radar share one Web Mercator grid, so they line up by construction.
- Base map: `us-atlas` states (Census 1:10m) through `topojson-client`, dynamically imported; only states near the view are drawn, which keeps the browser's paint cheap (all fifty states made the headless browser stall on every frame).
- Cities: a committed list of 263 cities built from Open-Meteo's geocoder, so labels are real towns (NWS's nearest-place names were hamlets, and their stations often report no temperature). Readings use `loadCurrentConditions`.
- Screen: inside the frame's panel; tiles as `<img>`, one frame visible at a time.
- Tokens: `color.broadcast.map-{water,land,border}` and `radar-{light,moderate,heavy}`.

## Surfaces touched

- `package.json` / `package-lock.json` — `us-atlas`, `topojson-client`, `@types/topojson-client` (dev dependencies; the app is bundled). npm also drops `design-delta`'s optional `yaml-to-momoa` peer from the lockfile on install.
- `README.md`, `docs/architecture.md`, `docs/testing.md` — the screen, `app/radar/`, the city list's builder, the tests.
- No fleet-surface row applies: no workflow, trigger or cron, no required check name, no secret. Cost: each open page now fetches up to seven cities' observations every ten minutes from api.weather.gov and the radar tiles from Iowa State, both keyless.
