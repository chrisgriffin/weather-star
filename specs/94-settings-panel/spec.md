# Spec: A settings panel for units, clock and location

## Overview

The window's corner has one control, "Change location". Replace it with a "Settings" panel that holds the location search and two new choices: imperial or metric units, and a 12- or 24-hour clock. The choices are kept in the browser like the place is.

## User scenarios

1. A viewer opens Settings, picks Metric, and every screen and the bar show °C, km/h, hPa, km and m; the Local Forecast's words come from the weather service in metric too.
2. A viewer picks the 24-hour clock and the header reads `17:04:09`.
3. A viewer searches a city or ZIP from the same panel, as "Change location" did.
4. On the next visit both choices are still set.

## Functional requirements

- FR1: The corner control is a "Settings" button that opens a labeled dialog with Units (Imperial, Metric), Clock (12-hour, 24-hour) and Location (the search, its matches, "Use my location"), and Close. It fades when idle, closes on Escape and returns focus, as the picker did.
- FR2: Metric shows temperatures in °C (Current Conditions, the bar, Extended Forecast, Local Radar's cities, Travel Forecast), wind and gusts in km/h, pressure in hPa, visibility in km and ceiling in m. Imperial is unchanged.
- FR3: With Metric, the forecast is loaded with the service's `units=si`, so the Local Forecast's words read in metric.
- FR4: The 24-hour clock shows `HH:MM:SS` with no AM/PM.
- FR5: Both choices are saved in `localStorage` and read on load; blocked or junk storage falls back to Imperial and 12-hour.

## Success criteria

- [ ] A "Settings" button opens a dialog with Units, Clock and Location; "Change location" is gone.
- [ ] Choosing Metric shows °C, km/h, hPa, km and m on every screen and the bar, and the Local Forecast's words in metric.
- [ ] Choosing the 24-hour clock shows the time with no AM/PM.
- [ ] Both choices survive a reload.
- [ ] **Runnable:** `npx vitest run app/settings.test.ts app/settings-panel.test.tsx app/weather/display.test.ts` passes, and fails on `develop` (none of these exist).
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
