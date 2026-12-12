# Spec: Let the viewer set the place, cycle the local forecast screens, and go back to a bitmap font

Issue: #47

## Overview

The app showed one screen, for wherever the browser said or for Atlanta when the location prompt went unanswered for eight seconds, after which it never moved. The place becomes the viewer's choice: a city or ZIP, kept in the browser, with the browser's position used whenever it answers. The app cycles the local forecast screens of the 1990s cable broadcasts: Current Conditions, Local Forecast (headed by any active alert), Extended Forecast and Travel Forecast. The broadcast font goes back to VT323, a bitmap face, since the screens it recalls were never anti-aliased.

Cut from #46's head, which has not merged. The map screens are a separate issue.

## Functional requirements

- FR-001: The place is `?lat=&lon=`, else the saved place, else the default. With neither of the first two, the browser is asked once and its position replaces the default whenever it answers, unless the viewer chose a place first.
- FR-002: "Change location" searches US places by city or ZIP (Open-Meteo's keyless geocoder), offers the matches, and saves the one picked. "Use my location" asks the browser and forgets the saved place. The control is reachable by keyboard, takes focus into its field, closes on Escape and returns focus.
- FR-003: The cycle moves on every ten seconds and wraps; the arrow keys step both ways and restart the wait. Pages that are not loaded yet are not in the cycle.
- FR-004: Local Forecast shows the next three forecast periods, one page each, in capitals after the period's name, the first page headed by each active alert's event, starred.
- FR-005: Extended Forecast shows the three days after today, each with its icon, short forecast, low and high. Travel Forecast shows fixed US cities four to a page, each with an icon, a low and a high.
- FR-006: `font-family.broadcast` is VT323, linked from `index.html` and `.storybook/preview-head.html`.

## Success criteria

The issue's `Done means` (#47), verbatim:

- [x] A "Change location" control takes a city or ZIP, offers the matching US places, and the chosen one is kept in the browser and used on the next visit. "Use my location" asks the browser. With neither, the app starts on the default and moves to the browser's position whenever it answers.
- [x] The app cycles Current Conditions, Local Forecast, Extended Forecast and Travel Forecast, about ten seconds a page, and the arrow keys step through them.
- [x] Local Forecast shows the NWS forecast's next periods in capitals, one page each, headed by any active alert's event for the point. Extended Forecast shows three days with an icon, the short forecast, the low and the high. Travel Forecast shows fixed US cities four to a page, each with an icon, a low and a high.
- [x] `font-family.broadcast` is a bitmap face again (VT323), linked from `index.html` and `.storybook/preview-head.html`.
- [x] **Runnable:** `npx vitest run app/screens/local-forecast.test.tsx app/screens/extended-forecast.test.tsx app/screens/travel-forecast.test.tsx app/location-picker.test.tsx` exits 0 (it exits 1 today: none of these exist).

## Out of scope

- Regional Observations, Regional Forecast and Local Radar, which need a base map and a radar source.
- Any network's name, logo or trademark.
