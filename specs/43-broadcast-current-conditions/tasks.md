# Tasks

## Setup

- [x] T001 Run the runnable line before any change: `app/weather/` does not exist, so it fails.
- [x] T002 Tokens: the broadcast primitives and semantics, `npm run build:tokens`, the token tests pass.
- [x] T003 `index.html` and `.storybook/preview-head.html`: the VT323 font link.
- [x] T004 `vite.config.ts`: collect `app/**/*.test.{ts,tsx}`.

## Data

- [x] T005 `app/weather/units.test.ts`, then `units.ts`.
- [x] T006 `app/weather/fixtures.ts`, `nws.test.ts`, then `nws.ts`.
- [x] T007 `app/weather/location.test.ts`, then `location.ts`.
- [x] T008 `app/weather/use-current-conditions.test.tsx`, then the hook.

## Frame and screen

- [x] T009 `components/broadcast-frame/`: component, stylesheet, contract, story, test with axe, Code Connect, index; `npm run drift:verify` passes.
- [x] T010 `app/clock.tsx`, `app/stage.tsx`, `app/screens/current-conditions.tsx`, each with a test and axe.
- [x] T011 `app/app.tsx` composes them; `app/app.test.tsx` runs it against the fake `fetch`.

## Surfaces

- [x] T012 `README.md`, `docs/architecture.md`, `docs/testing.md`.
- [x] T013 Cost and required check names: confirm none added or changed.
- [x] T014 `npm run verify` and Knip pass; the runnable line passes.
