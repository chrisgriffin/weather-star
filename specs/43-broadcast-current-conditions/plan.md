# Plan: Build the broadcast frame and the Current Conditions screen from live NWS data

## Technical context

- api.weather.gov is free, needs no key and sends CORS headers, so the browser calls it directly and the app stays a static site on Pages. The service asks callers for a `User-Agent`; a browser cannot set one and sends its own.
- `/points/{lat},{lon}` gives the forecast point's place, time zone and station list; the first station's `/observations/latest` gives SI values tagged with WMO unit codes, any of which may be `null`.
- No new dependency: `fetch`, `Intl.DateTimeFormat` and `navigator.geolocation` cover it.

## Design

- **Tokens.** Primitives `color.navy.{500,700,800,900}`, `color.violet.800`, `color.orange.700`, `color.amber.400`, `color.yellow.300`, `font-family.pixel` (VT323) and `font-size.64`; semantics `color.broadcast.{sky-top,sky-bottom,band-start,band-end,panel,panel-edge,ticker,title,text,shadow}` (same value in both modes, since the screens have one look), `font-family.broadcast` and `font-size.6xl`.
- **`components/broadcast-frame/`.** The frame at a fixed 640 by 480, a three-row grid. The backdrop and the header band are `linear-gradient()`s over broadcast tokens, which a contract style binding cannot express; the contract says so and binds the rest. The text shadow's 2px offset is the one literal, in a property Stylelint does not check.
- **`app/weather/`.** `units.ts` (conversions, null-safe), `nws.ts` (`loadCurrentConditions`, an injectable `fetch`), `location.ts` (address, browser, default), `use-current-conditions.ts` (load, reload every ten minutes, keep the last good result), `fixtures.ts` (canned responses and a fake `fetch`).
- **`app/`.** `stage.tsx` scales the 640 by 480 screen to the window with CSS `scale`; `clock.tsx` ticks each second in the place's time zone; `screens/current-conditions.tsx` lays out the panel; `app.tsx` composes them.
- `vite.config.ts` collects `app/**/*.test.{ts,tsx}`, since the data layer's tests are plain `.ts`.

## Surfaces touched

- `index.html` and `.storybook/preview-head.html` — the VT323 font link, per the font coupling in `CLAUDE.md`.
- `README.md` — what the app shows, the location order, the fourth component, the token tiers.
- `docs/architecture.md` — the app section names `app/weather/`, the stage, clock and screen; the components paragraph names `broadcast-frame`.
- `docs/testing.md` — the Vitest include pattern, the app's tests, the frame's axe coverage.
- cost — none: no trigger, cron or job is added. Each open page makes three API calls every ten minutes.
- required check names — none change.
