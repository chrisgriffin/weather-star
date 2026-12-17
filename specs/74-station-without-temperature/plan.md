# Plan: A station with no temperature: try the next nearest

## Technical context

`app/weather/nws.ts`'s `loadCurrentConditions` already falls through an offline station (#44). The radar's `loadRadarCities` and Current Conditions both use it.

## Design

In the station loop, a reading whose temperature converts to null is remembered as the fallback and the loop moves on. The first reading with a temperature returns at once. After the loop, the remembered reading returns if there is one, otherwise the last failure is thrown. The pressure trend is fetched only for the reading returned.

## Surfaces touched

- `docs/architecture.md` — `nws.ts`'s description: the nearest station that answers with a temperature.
