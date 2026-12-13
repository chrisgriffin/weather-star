# Plan: Travel Forecast: smooth blue fade

## Technical context

`app/screens/travel-forecast.module.css` draws the background; `test-utils/screen-look.test.ts` reads it. No new tokens: the edge and middle colors already exist.

## Design

Replace the seven-stop banded gradient with a three-color linear gradient (edge, middle, edge), evenly spaced, so the middle color lands at half height.

## Surfaces touched

- `docs/architecture.md` — the Travel Forecast is described as fading, not banded.
- `docs/testing.md` — the look test's description says fade, not bands.
