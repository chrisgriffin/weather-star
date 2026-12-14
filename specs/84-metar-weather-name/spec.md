# Spec: The app goes blank for Los Angeles: the service's presentWeather taken for the METAR's

## Overview

The app goes blank (a white page) for Los Angeles. The weather service's observation has its own `presentWeather` field, a list, and #82 used the same name for the weather read from the raw METAR. When a station sends no METAR (Los Angeles downtown, FHMC1), the reading keeps the service's empty list, the sky's condition becomes `[]`, and the bar's text throws looking up its label, which unmounts the whole app. Give the METAR's weather its own name, so the service's field is never taken for it.

## User scenarios

- A viewer in Los Angeles sees the cycle run, not a white page.

## Functional requirements

- FR1: The weather read from a METAR is carried as `metarWeather`, a name the service's observation does not use.

## Success criteria

- [ ] A reading with the service's own `presentWeather: []`, no METAR, no icon and no cloud layers has no sky, not a sky of `[]`.
- [ ] The app stays up for Los Angeles past its first reload.
- [ ] **Runnable:** `npx vitest run app/weather/nws.test.ts` passes, and its new test fails on `develop`.
- [ ] `npm run verify` exits 0.
