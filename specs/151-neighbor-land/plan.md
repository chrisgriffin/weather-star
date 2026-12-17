# Plan: Local Radar: Canada and Mexico drawn as land, not water

- `package.json`: `sane-topojson` (MIT, Natural Earth 1:50m) as a dev dependency, beside `us-atlas`; its North America file (countries and lakes, about 340 KB gzipped) is bundled into the radar's own lazy chunk. `world-atlas` was tried first, but its countries cover the lakes and it has no lakes layer.
- `app/radar/basemap.ts`: load `sane-topojson/dist/north-america_50m.json` with the states; land is every nearby non-US country polygon, then the states; a new `lakes` path is the nearby lakes; borders are the state lines plus the country lines.
- `app/screens/local-radar.tsx` and `.module.css`: the lakes path, filled with the map's water token, between the land and the borders.
- `app/radar/basemap.test.ts`: points across the border are filled (nonzero, as SVG fills), and the ocean and Lake Erie are not.

## Surfaces touched

- `README.md` — the radar's description names the neighboring countries.
- `docs/architecture.md` — the basemap's sources.
- `docs/testing.md` — the basemap test line.
