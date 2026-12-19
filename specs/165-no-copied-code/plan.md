# Plan: Remove every copied block of code jscpd finds

## Technical context

CSS modules (Vite, postcss-modules) support `composes` across files, and `stylelint-config-css-modules` allows it. Tests run in Vitest; helpers stay in the test file that uses them unless two files share one.

## Design

- **Visually hidden text** (ticker, title card, travel forecast): one `.hidden` rule in `app/visually-hidden.module.css`, imported by each component in place of its own copy. A `composes` wrapper in each stylesheet would itself be a copy, so the components import it directly.
- **Raised panel** (dev controls, settings dialog): the six shared border, radius, surface, color and font declarations move to `.panel` in `app/raised-panel.module.css`; each rule `composes` it and keeps its own placement and padding.
- **Tests**: one helper per copy, beside the tests that use it: `step`, `hold` and `choosePortland` in `app.test.tsx`; `renderPaused` in `cycle.test.ts`; `everyTrackFailed` in `music.test.tsx`; `sundayToTuesday` in `forecast.test.ts`; `noTemperature` and `silentStations` in `nws.test.ts`; `throughFirstReload` in `use-load.test.tsx`; `renderKeepingEveryAnswer` in `use-location.test.ts`; and `test-utils/repo-file.ts` (`root`, `read`) for `app-name.test.ts` and `seo.test.ts`.

A refactor with no behavior change: the existing suite is the test, and the jscpd command is the check.

## Surfaces touched

- `app/*.module.css`, `app/screens/*.module.css`, `app/ticker.tsx`, `app/screens/title-card.tsx`, `app/screens/travel-forecast.tsx`; the test files above. No published surface.
