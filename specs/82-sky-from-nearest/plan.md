# Plan: Read what the decoded reading drops

## Technical context

`app/weather/nws.ts` loads the latest observation of the nearest stations; the service's observation carries `rawMessage`, the METAR it decoded, for airport (ASOS/AWOS) stations. Volunteer stations send none.

## Design

- `app/weather/metar.ts`: `parseMetar(raw)` → temperature, dewpoint, cloud layers in the service's shape, present weather as a `Condition`.
- `nws.ts`: `withMetar(o)` fills the gaps and adds `presentWeather`; `skyOf` ranks icon, present weather, cloud layers. The station loop keeps every reading that answered, stops once one has a temperature and one a sky, and returns the nearest with a temperature with the sky, description and ceiling of the nearest with a sky when it has none.

## Surfaces touched

- `docs/architecture.md` — `nws.ts` and `metar.ts`.
