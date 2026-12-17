# Spec: A station with no temperature drops its city: try the next nearest

## Overview

Los Angeles is missing from the Local Radar on a map centered on it. Its nearest observation station, LOS ANGELES DOWNTOWN (FHMC1), sometimes posts a latest observation with no temperature (`value: null`, quality code `Z`). The loader takes the first station that answers even without a temperature, and the radar leaves off a city with none, so LA's label is dropped while the next two stations, Hawthorne and LAX, both have one. The same gap leaves Current Conditions without a temperature for a place near such a station. When the nearest station's latest reading has no temperature, the loader should try the next nearest, and keep the first reading only if none of them has one.

## User scenarios

- A viewer whose map covers Los Angeles sees LA labeled with a temperature, read from the nearest station that has one.
- A viewer near a station that has posted no temperature still sees a temperature on Current Conditions, from the next nearest station.

## Functional requirements

- FR1: `loadCurrentConditions` tries the three nearest stations in order and returns the first whose latest observation has a temperature.
- FR2: If none of them has one, it returns the nearest station's reading that answered, temperature null.
- FR3: If none answers at all, it fails as before.

## Success criteria

- [ ] When the nearest station's latest observation has no temperature and a next-nearest one has, the conditions come from the next-nearest station.
- [ ] When none of the stations tried has a temperature, the conditions still load from the nearest, with the temperature null.
- [ ] **Runnable:** `npx vitest run app/weather/nws.test.ts` passes, and its new fall-through test fails on `develop`.
- [ ] `npm run verify` exits 0.
