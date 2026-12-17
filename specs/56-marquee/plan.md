# Plan: Bottom bar: a marquee of ads, and typed-out weather lines on Current Conditions

## Design

- `app/ticker.tsx`: `Ticker({ mode, lines, ads })` picks `TypedLines` or `Marquee`; both read the reduced-motion setting through the existing `useSyncExternalStore` watch. `conditionLines`, `crawlMs` and `stillPages` are unchanged.
- `app/ticker.module.css`: the crawl loops; a visually hidden class for the whole line.
- `app/app.tsx`: `Page.bar`; Current Conditions sets "conditions".

## Surfaces touched

- `README.md`, `docs/architecture.md`, `docs/testing.md` — the bar's two modes.
- No fleet-surface row applies: no workflow, trigger or cron, no required check name, no secret, no new network call.
