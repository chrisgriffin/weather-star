# Plan: Try the five nearest stations

## Technical context

Stacked on #74's fall-through in `app/weather/nws.ts`. Measured live: with three stations, Honolulu had no temperature; with five, it reads one from Wheeler (PHHI). A station tried costs one request only when the nearer ones lack a temperature.

## Design

`STATIONS_TRIED` goes from 3 to 5.

## Surfaces touched

- `docs/architecture.md` — `nws.ts`'s description says five nearest.
