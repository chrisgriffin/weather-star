# Tasks: A failed first weather load retries within seconds, not ten minutes

- [x] T001 `app/weather/use-load.test.tsx`: the retry cadence, the interval after success, a failed reload, a load that never answers, cleanup and a new place.
- [x] T002 `app/weather/use-load.ts`: a `setTimeout` chain with `RETRY_MS` while there is no data, each load raced against `LOAD_TIMEOUT_MS`.

## Surfaces

- [x] T003 `docs/architecture.md`: `use-load.ts`'s retries and timeout.
