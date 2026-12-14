# Spec: Test against the weather service's real responses, recorded

## Overview

The tests' weather-service fixtures are hand-cut copies that leave out fields the real service sends (`presentWeather`, `rawMessage`), so #84's blank page passed every test. Record the service's real responses, unchanged, for a few places whose stations have caused trouble, and replay them in a test that runs the whole cycle for each place, so a mismatch with the real data fails the gate.

## User scenarios

- A developer changes how an observation is read; a field the service really sends that the change mishandles fails `npm run verify`, before the app goes blank for anyone.
- A developer meets a new station quirk, runs `npm run record:nws`, and the recordings carry it from then on.

## Functional requirements

- FR1: `npm run record:nws` runs the app's own loaders (conditions, forecast with alerts, radar cities, travel cities) against the live service for each recorded place and writes every response, status and body, to `app/weather/recorded/<slug>.json`. Station lists are cut to the five the app reads.
- FR2: `replayFetch` answers from a recording, and 404s anything not recorded.
- FR3: For each recording, every sky loaded is a known condition or none, and the app runs the whole cycle with every page headed and nothing logged as an error.
- FR4: The gate never calls the live service: the recorder is skipped unless `RECORD_NWS` is set.

## Success criteria

- [ ] `npm run record:nws` records, through the app's own loaders, every weather-service response for Atlanta, Los Angeles, Palm Springs and Honolulu (conditions, forecast, alerts, radar cities and travel cities) into `app/weather/recorded/`.
- [ ] For each recording, the app steps through every page with a heading and no error logged, and every sky it loads (the place's and each radar city's) is a known condition or none.
- [ ] **Runnable:** `npx vitest run app/recorded.test.tsx` passes, and fails on `develop` before #84's fix.
- [ ] `npm run verify` exits 0.
