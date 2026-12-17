# Spec: Try the five nearest stations for a temperature, not three

## Overview

Some places' three nearest stations can all go an hour or more without posting a temperature. Honolulu's do (PHNL, PHNG, PHJR all `null` in their latest readings), while its 4th and 5th nearest (PHHI, PHMK) report one, so Honolulu stays off the radar even after #74. Try the five nearest stations instead of three.

## User scenarios

- A viewer whose map covers Honolulu sees it labeled with a temperature.

## Functional requirements

- FR1: `loadCurrentConditions` tries up to the five nearest stations for a reading with a temperature.

## Success criteria

- [ ] When the four nearest stations have no temperature and the fifth has one, the conditions come from the fifth.
- [ ] **Runnable:** `npx vitest run app/weather/nws.test.ts` passes, and its five-station test fails before the change.
- [ ] `npm run verify` exits 0.
