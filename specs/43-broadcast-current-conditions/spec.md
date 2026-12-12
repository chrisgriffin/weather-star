# Spec: Build the broadcast frame and the Current Conditions screen from live NWS data

**Issue**: [#43](https://github.com/chrisgriffin/weather-star/issues/43)

## Overview

The app is a placeholder screen. The target is the 1990s cable "local forecast" sequence: a blue backdrop, a gold header band with a two-line title and a clock, a content panel in chunky bitmap type with drop shadows, a bar along the bottom, and a set of screens that cycle. This is the first slice: the frame every screen shares and the Current Conditions screen inside it, filled from the National Weather Service's free, keyless API.

It is an homage built from scratch: no Weather Channel name, logo or trademark, no code from other homages, and an openly licensed font (VT323, SIL Open Font License).

## The sequence, slice by slice

Each slice is its own spec and pull request; this spec is slice 1.

1. **Frame and Current Conditions** (this spec): the frame, the data client for the latest observation, the location, the clock, the screen scaled to the window.
2. **Local Forecast**: the NWS text forecast (`/gridpoints/.../forecast`), its periods paged across the panel.
3. **Extended Forecast**: the next days with high, low and an original pixel icon per condition; the icon set also lands on Current Conditions.
4. **Screen cycle and bottom bar**: the screens rotate on a timer, the bottom bar cycles the current readings, and the pressure trend (rising or falling) from the last two observations.
5. **Latest Observations**: nearby stations' temperature, sky and wind in a table.
6. **Almanac**: sunrise and sunset computed in the browser, and the moon's phases.
7. **Local Radar**: the NWS radar mosaic for the point's radar station, if its imagery allows embedding.

## User scenarios

- A person runs `npm run dev`, allows or refuses their location, and sees Current Conditions for where they are, or for Atlanta.
- A person opens the published site with `?lat=34.05&lon=-118.25` and sees Los Angeles.
- The weather service is down or the place is outside it: the panel says the conditions are unavailable, and the frame and clock still show.

## Functional requirements

- FR-001: A `BroadcastFrame` component draws the 640 by 480 frame: a header band with a two-line title (`title`, `subtitle`) and a `clock` slot, the content panel (`children`) and a `ticker` slot in the bottom bar. It has a contract, a story, a test and an axe check.
- FR-002: The frame's colors and font are semantic tokens (`color.broadcast.*`, `font-family.broadcast`, `font-size.6xl`) over new primitives; no stylesheet carries a literal color or font.
- FR-003: The app finds the place from `?lat=&lon=` in the address, then the browser's geolocation, then Atlanta.
- FR-004: The app loads the point, its nearest station and that station's latest observation from api.weather.gov, converts them to US units, shows temperature, sky, wind (and gusts), humidity, dewpoint, ceiling, visibility, pressure and the heat index or wind chill, and reloads every ten minutes.
- FR-005: A failed load shows "Conditions unavailable" in the panel; a failed reload keeps the last good conditions.
- FR-006: The screen is scaled to fit the window at 4:3, letterboxed, and the clock shows the place's own time zone once the conditions load.

## Success criteria

The issue's Done means, verbatim:

- [x] `npm run dev` shows the Current Conditions screen in the broadcast frame, scaled to fit the window at 4:3, with temperature, sky condition, wind, humidity, dewpoint, ceiling, visibility, pressure and the station's name from the latest NWS observation for the chosen location.
- [x] The location comes from `?lat=&lon=` in the address, then the browser's geolocation, then a fixed default; a failed fetch shows a "conditions unavailable" message in the panel instead of a blank screen.
- [x] The frame is a contracted component with a story, a test and an axe check; its colors and fonts are new semantic tokens, and `npm run drift:verify` passes.
- [x] The NWS client and the unit conversions have tests that run without the network.
- [x] **Runnable:** `npx vitest run app/weather` passes (the work adds `app/weather/`; it does not exist yet).

## Out of scope

- Slices 2 to 7 above, the screen cycle, icons and the pressure trend.
- Music, a settings screen, or any location search beyond the address.
- Retiring `Badge`, `Card` and `Button`; the app no longer uses `Card` or `Badge`, and they stay as the design system's examples.
