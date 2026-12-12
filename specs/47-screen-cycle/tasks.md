# Tasks: Let the viewer set the place, cycle the local forecast screens, and go back to a bitmap font

## Setup

- [x] T001 Run the runnable line on #46's head: it exits 1.

## Data

- [x] T002 `nws.ts`: export the point, JSON and icon helpers; rank a two-part icon's conditions.
- [x] T003 `forecast.ts` and its tests: forecast periods, alerts, extended days, travel cities.
- [x] T004 `location.ts`: saved place and place search, with tests; `resolveLocation` removed.
- [x] T005 `use-location.ts` and `use-load.ts`, with tests.

## Screens

- [x] T006 `screens/status`, `local-forecast`, `extended-forecast`, `travel-forecast`, each with a test and axe.
- [x] T007 `cycle.ts` and its test.
- [x] T008 `location-picker.tsx` and its test, with axe closed and open.
- [x] T009 `app.tsx`: the pages, the cycle, the picker; `app.test.tsx` walks it.
- [x] T010 Tokens: `font-family.broadcast` back to VT323.

## Surfaces

- [x] T011 `index.html` and `.storybook/preview-head.html`: the VT323 link.
- [x] T012 `README.md`: the cycle and the place.
- [x] T013 `docs/architecture.md`: the cycle, screens, picker, place order and font.
- [x] T014 `docs/testing.md`: the new tests.
- [x] T015 Cost and check names: the extra calls are keyless; no check name changes.
- [x] T016 `npm run verify`, Knip and the runnable line pass.
