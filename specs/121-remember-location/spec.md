# Spec: Remember the location once it is set, including the browser's

## Overview

A city or ZIP picked in Settings is kept for the next visit, but a position the browser gives is not, so each visit opens on Atlanta and waits for the browser again. Once a location is set, by either route, the app opens on it from then on.

## User scenarios

- A viewer allows the browser's location on a first visit. On every later visit the app opens on that place at once, without asking the browser.
- A viewer presses "Use my location" in Settings. The browser's answer replaces the picked city, and later visits open on it.
- A viewer picks a city after that. The city replaces the browser's position.
- A link with `?lat=&lon=` shows that place for the visit, and the next plain visit opens on the place last set.

## Functional requirements

1. `savePlace` keeps a location with or without a name; `savedPlace` reads either back.
2. The browser's answer at load is kept, unless the viewer has picked a place meanwhile.
3. "Use my location" keeps the browser's answer in place of the saved place.
4. The address's `lat`/`lon` is never kept.

## Success criteria

- [ ] A position the browser gives, on its own or through "Use my location", is kept and shown on the next visit without asking the browser again.
- [ ] A city or ZIP picked in Settings is still kept the same way, and the newest choice of either kind wins.
- [ ] `?lat=&lon=` in the address still wins for that visit, and is not kept.
- [ ] **Runnable:** `npx vitest run app/weather/use-location.test.ts app/weather/location.test.ts` passes.
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
