# Plan: Remove unused paths

## Design

- `app/radar/map.ts`: drop the `zoom` parameter from `toWorld`, `fromWorld`, `projector`, `tilesFor` and `radarTileUrl`; `worldSize` becomes a constant at `ZOOM`.
- `app/radar/basemap.ts`, `app/screens/local-radar.tsx` and the tests: stop passing `ZOOM`; the zoom-0 case in `map.test.ts` goes.
- `app/weather/location.ts`: `savePlace(storage, place: Location)`, no `removeItem` branch.
- `tokens/json/semantics/color.json`: delete `color.broadcast.panel-light`; a token test holds it gone.

## Surfaces touched

- Docs that name a removed parameter or the token, if any.
