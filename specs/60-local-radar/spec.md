# Spec: Local Radar: live radar loop over a regional map, with nearby cities' icons and temperatures

## Overview

The broadcasts' Local Radar screen showed a plain map of the region with the radar looping over it. The app adds it to the cycle after Extended Forecast: the states around the chosen place, the last fifty minutes of NEXRAD radar looping over them, and the larger nearby cities, each with its name, a condition icon and its temperature. The regional map screens stay in #49.

## User scenarios

1. A viewer in Atlanta reaches Local Radar: Georgia and its neighbors, rain moving in from the coast, and Atlanta, Birmingham, Huntsville, Macon and Augusta labeled with their temperatures and skies.
2. A city's station reports no temperature: that city is left off.
3. The city readings fail: the radar and map still show.

## Functional requirements

- FR1: `app/radar/map.ts` projects onto Web Mercator at zoom 7 for a 540 by 292 map, lists the covering tiles, and builds Iowa State NEXRAD (`nexrad-n0q-900913`) tile URLs for six frames, fifty minutes ago to now.
- FR2: `app/radar/basemap.ts` draws the states near the view from `us-atlas` as land and border paths, loaded on demand.
- FR3: `app/radar/cities.ts` picks up to seven cities from `us-cities.json`, largest first, whose whole label (its name's width at 8 pixels a character, never narrower than its reading, by 52 pixels) sits inside the map, clear of the legend and of every label already taken, and loads each one's latest observation; any without a temperature is dropped.
- FR4: `us-cities.json` is generated from `scripts/radar-city-names.txt` by `scripts/build-radar-cities.mjs` through Open-Meteo's geocoder, and committed.
- FR5: `app/screens/local-radar.tsx` shows the map, loads every frame's tiles at once and shows one at a time (500 ms each, holding on now), labels the cities, and carries a Light to Heavy legend. Colors are tokens.

## Success criteria

- [ ] The cycle has a Local Radar screen after Extended Forecast, showing a map of the region around the place with state lines.
- [ ] Live radar is drawn over the map, aligned to it, looping through the last 50 minutes.
- [ ] Nearby cities are on the map at their own positions, each with its name, a condition icon and its temperature; a city whose data fails is left off, and the radar still shows.
- [ ] A legend reads Light to Heavy.
- [ ] Every color is a `--ws-*` token; `npm run verify` passes.
- [ ] **Runnable:** `npx vitest run app/radar app/screens/local-radar.test.tsx` exits 0.
