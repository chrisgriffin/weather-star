# Tasks: A failed first weather load retries within seconds, not ten minutes

- [x] T001 `app/weather/use-load.test.tsx`: the retry cadence, the interval after success, a failed reload, cleanup and a new place.
- [x] T002 `app/weather/use-load.ts`: a `setTimeout` chain with `RETRY_MS` while there is no data.

## Surfaces

- [x] T003 `docs/architecture.md`: `use-load.ts`'s retries.
