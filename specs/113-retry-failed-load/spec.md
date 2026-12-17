# Spec: A failed first weather load retries within seconds, not ten minutes

## Overview

When a weather request fails before any data has come in, its screen says "Forecast unavailable" (or its own "unavailable" line) until the next scheduled reload, ten minutes later. A load with nothing yet on screen should try again soon, after 15 seconds, then 30, then every 60, until it gets data, and then go back to its usual reload interval. Data already on screen still stays through a failed reload.

## Functional requirements

- FR1: A load with no data yet that fails shows its error and tries again after 15 seconds, then 30, then every 60, until one succeeds.
- FR2: Once a load succeeds, the next reload waits the load's usual interval.
- FR3: A failed reload after data is on screen keeps the data and waits the usual interval, with no short retries.
- FR4: A load that has not settled after 30 seconds (`LOAD_TIMEOUT_MS`) fails as above, and its late result is ignored.
- FR5: A new place, or unmounting, cancels every pending reload and retry.

## Success criteria

- [ ] A first load that fails shows its error, tries again 15 seconds later, then 30 seconds after that, then every 60, and shows the data once a try succeeds.
- [ ] After a success, reloads go back to the load's usual interval; a failed reload keeps the data on screen and starts no retries.
- [ ] A load that has not answered in 30 seconds counts as failed, so a hung first load retries 15 seconds later and a hung reload keeps the data and the next reload still comes at the usual interval; a timed-out load's late answer is ignored.
- [ ] **Runnable:** `npx vitest run app/weather/use-load.test.tsx` passes.
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
