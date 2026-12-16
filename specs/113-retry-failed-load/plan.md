# Plan: A failed first weather load retries within seconds, not ten minutes

## Design

`app/weather/use-load.ts` replaces its `setInterval` with a chain of `setTimeout`: each load schedules the next one when it settles. A success, or a failure once data has arrived, waits `refreshMs`; a failure with no data yet waits the next of `RETRY_MS` (15, 30, 60 seconds), holding at the last. The effect's cleanup clears the pending timer, so a new place or an unmount cancels it. Tests in `app/weather/use-load.test.tsx` drive it with fake timers.

## Surfaces touched

- `docs/architecture.md` — `use-load.ts`'s line now names the retries.
