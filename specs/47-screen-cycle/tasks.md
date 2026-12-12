# Tasks: Let the viewer set the place, cycle the local forecast screens, and go back to a bitmap font

## Setup

- [x] T001 Run the runnable line on #46's head: it prints `0`.

## Place

- [x] T002 `location.ts`: no browser timeout, `Place`, saved place, `searchPlaces`; `resolveLocation` removed; tests.
- [x] T003 `use-location.ts`: address, saved place, default then the browser's late answer; choose and use-my-location; tests.
- [x] T004 `location-picker.tsx` and its stylesheet; `app/location-picker.test.tsx` with axe.

## Data

- [x] T005 `nws.ts`: shared point and icon parsing; `loadLocalForecast` with alerts, `extendedDays`, `loadTravelForecast`; fixtures and tests.
- [x] T006 `use-weather.ts` replaces `use-current-conditions.ts`; tests moved.

## Screens

- [x] T007 `screen-message.tsx`; Current Conditions uses it.
- [x] T008 Local Forecast, Extended Forecast and Travel Forecast panels, each with its test and axe.
- [x] T009 `use-screen-cycle.ts` and `app.tsx`: the page list, ten seconds a page, the arrow keys; `app.test.tsx`.

## Font

- [x] T010 `font-family.pixel` (VT323) for `font-family.broadcast`; `index.html` and `.storybook/preview-head.html`.

## Surfaces

- [x] T011 `README.md`, `docs/architecture.md`, `docs/testing.md`.
- [x] T012 `npm run verify` exits 0 and the runnable line prints `1`.
