# Plan: Recorded weather-service responses

## Technical context

`app/weather/fixtures.ts` builds responses by hand. The app's network calls all go through loaders that take a `fetch`: `loadCurrentConditions`, `loadForecast`, `loadRadarCities`, `loadTravel`. The service refuses Node's default User-Agent.

## Design

- `app/weather/recorded/replay.ts`: the `Recording` shape, `RECORDED_PLACES` with why each is there, and `replayFetch`.
- `app/weather/recorded/record.test.ts`: a vitest file skipped unless `RECORD_NWS`; wraps `fetch` to record, sets a User-Agent, keeps the first five stations of a list. `npm run record:nws` runs it.
- `app/recorded.test.tsx`: per recording, the loaders' skies, then the app with `dev` on, waiting until every recorded URL has been asked for, stepping through as many pages as the dev controls count.
- `.prettierignore`: the recordings stay as the service sent them.

## Surfaces touched

- `CLAUDE.md` — `npm run record:nws` in the repo commands.
- `docs/architecture.md` — `recorded/`.
- `docs/testing.md` — `app/recorded.test.tsx`.
