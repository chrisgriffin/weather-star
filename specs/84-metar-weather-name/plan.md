# Plan: Give the METAR's weather its own name

## Technical context

`withMetar` in `app/weather/nws.ts` spreads the service's observation and adds the METAR's weather; with no `rawMessage` it returns the observation unchanged, its own `presentWeather` list included, and `skyOf` read that list as a condition.

## Design

Rename the added field `metarWeather` in `nws.ts`.

## Surfaces touched

- none — an internal field name; no doc names it.
