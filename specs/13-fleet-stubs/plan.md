# Plan: add the fleet's Evaluator and @claude stubs

## Approach

Run ops's `npm run target:add -- weather-star --into <this checkout>`, which copies design-delta's two stubs and renames the target.

## Surfaces touched

- `.github/workflows/evaluator-gate.yml`, `.github/workflows/claude-mention.yml` — the stubs.
- cost — none: both call shared workflows already running for every target.
