# Spec: Let the viewer set the place, cycle the local forecast screens, and go back to a bitmap font

Issue: #47

## Overview

The app shows one screen for one place, and the place is wherever the browser says, or Atlanta when the location prompt goes unanswered for eight seconds; after that it never moves. This makes the place the viewer's choice: a city or ZIP they type, remembered between visits, with the browser's position used whenever it answers, even late. The app then cycles through Current Conditions, Local Forecast (with any active alert), Extended Forecast and Travel Forecast. The broadcast font goes back to a bitmap face.

This branch is cut from #46's head (`492f7bf`, issue #45), which has not merged.

## User scenarios

- A viewer types `30303` or `Denver`, picks "Denver, Colorado" from the matches, and every screen is for Denver, today and on their next visit.
- A viewer with nothing saved opens the app, sees Atlanta, answers the location prompt a minute later, and the screens move to where they are.
- A viewer who saved a place presses "Use my location", answers the prompt, and the screens move to where they are.
- The screens turn over about every ten seconds; the left and right arrow keys step back and forward.
- A winter storm warning is in effect, and every Local Forecast page is headed by it.

## Functional requirements

- FR-001: A "Change location" control opens a search for a city or ZIP. The matches are US places, from Open-Meteo's free, keyless geocoding API. Choosing one saves it in `localStorage` and moves the app there. A saved place is used on the next visit, and the browser is not asked.
- FR-002: "Use my location" forgets the saved place and asks the browser. With no saved place (and no `?lat=&lon=`), the app starts on Atlanta and asks the browser, and moves to its answer whenever it comes. A late answer never overrides a place the viewer chose meanwhile.
- FR-003: The app shows Current Conditions, then each Local Forecast page, the Extended Forecast, then each Travel Forecast page, ten seconds a page, and wraps. ArrowRight steps forward, ArrowLeft back, and either restarts the page's ten seconds; an arrow typed into the search field does not step.
- FR-004: Local Forecast shows the next three NWS forecast periods, one a page, each as the period's name and its detailed forecast in capitals, headed by the event of every active alert for the point.
- FR-005: Extended Forecast shows the three days after today: the weekday, an icon, the short forecast, the low (the night before) and the high.
- FR-006: Travel Forecast shows twelve fixed US cities four to a page, each with an icon, a low and a high from its own NWS forecast. A city whose forecast fails shows N/A and the rest still show.
- FR-007: `font-family.broadcast` is VT323 (primitive `font-family.pixel`), linked from `index.html` and `.storybook/preview-head.html`; Roboto Condensed and `font-family.condensed` go.

## Success criteria

The issue's `Done means` (#47), verbatim:

- [x] A "Change location" control takes a city or ZIP, offers the matching US places, and the chosen one is kept in the browser and used on the next visit. "Use my location" asks the browser. With neither, the app starts on the default and moves to the browser's position whenever it answers. The work adds its test, `app/location-picker.test.tsx`.
- [x] The app cycles Current Conditions, Local Forecast, Extended Forecast and Travel Forecast, about ten seconds a page, and the arrow keys step through them.
- [x] Local Forecast shows the NWS forecast's next periods in capitals, one page each, headed by any active alert's event for the point. Extended Forecast shows three days with an icon, the short forecast, the low and the high. Travel Forecast shows fixed US cities four to a page, each with an icon, a low and a high. The work adds a test for each screen: `app/screens/local-forecast.test.tsx`, `app/screens/extended-forecast.test.tsx` and `app/screens/travel-forecast.test.tsx`.
- [x] `font-family.broadcast` is a bitmap face again (VT323), linked from `index.html` and `.storybook/preview-head.html`.
- [x] **Runnable:** `npx vitest run app/screens/local-forecast.test.tsx app/screens/extended-forecast.test.tsx app/screens/travel-forecast.test.tsx app/location-picker.test.tsx 2>&1 | grep -cE "Test Files +4 passed \(4\)"` prints `1` (it prints `0` today: none of the four files exist yet, and vitest runs whichever of them exist, so a bare exit-code check would pass with one left out).

## Out of scope

- Regional Observations, Regional Forecast and Local Radar: they need a base map and a radar source, a separate issue.
- Places outside the US: the NWS covers the US only.
- Any network's name, logo or trademark.
