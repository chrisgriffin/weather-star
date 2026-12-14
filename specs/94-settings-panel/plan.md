# Plan: A settings panel for units, clock and location

## Design

- `app/settings.ts`: `Settings` (`units: "imperial" | "metric"`, `clock: "12" | "24"`), its defaults, `savedSettings`/`saveSettings` on `localStorage` under `weather-star:settings`, and `useSettings`.
- `app/weather/display.ts`: the screens' values in the viewer's units, from the US values the loaders return (°F, mph, inHg, miles, feet), so the loaders and their tests stay as they are.
- `forecast.ts`: `loadForecast(location, fetch, units)` asks for `?units=si` with Metric; the periods' temperatures stay °F, converted without rounding. The app keeps the imperial forecast loaded beside it, shown until the metric one is in or when it fails, and every loader hands over exact values that `display.ts` rounds once.
- `clock.tsx`: `formatClock` and `Clock` take `hour12`.
- `settings-panel.tsx` (renamed from `location-picker.tsx`, its test too): the opener and dialog, with two radio groups above the location search.
- Screens, ticker and radar take `units`, Imperial by default.

## Surfaces touched

- `README.md` — "Change location" becomes Settings, with units and clock.
- `docs/architecture.md` — `settings-panel.tsx`, `settings.ts`, `display.ts`.
- `docs/testing.md` — the new and renamed tests.
