# Plan: Title card only while loading

## Design

- `app/app.tsx`: the card shows while `current.status === "loading"`. The `introMs` prop goes.
- `app/intro.ts` and its test go: with no hold, the hook is the load state itself.
- `app/app.test.tsx`: the "#50 holds its time" test becomes one that the weather shows within a second. `app/screens/title-card.test.tsx` drops the check that the sequence settles a second before `INTRO_MS`.

## Surfaces touched

- `docs/architecture.md`: the `intro.ts` row goes.
- `docs/testing.md`: the `intro.test.ts` mention goes.
- `app/screens/title-card.module.css`: its comment no longer names `INTRO_MS`.
