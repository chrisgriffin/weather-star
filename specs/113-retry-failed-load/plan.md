# Plan: A failed first weather load retries within seconds, not ten minutes

## Design

`app/weather/use-load.ts` replaces its `setInterval` with a chain of `setTimeout`: each load schedules the next one when it settles. A success, or a failure once data has arrived, waits `refreshMs`; a failure with no data yet waits the next of `RETRY_MS` (15, 30, 60 seconds), holding at the last. Each load races a `LOAD_TIMEOUT_MS` (30 seconds) timer that rejects, so a load that never settles takes the failure path; the race settles once, so a timed-out load's late result is dropped. The effect's cleanup clears the deadline and the pending timer, so a new place or an unmount cancels both. Tests in `app/weather/use-load.test.tsx` drive it with fake timers.

## Surfaces touched

- `docs/architecture.md` — `use-load.ts`'s line now names the retries and the timeout.
