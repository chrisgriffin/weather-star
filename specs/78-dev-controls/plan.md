# Plan: Dev mode: step through and pause the screens

## Technical context

`app/cycle.ts`'s `useCycle` drives the pages and is used only by `Rotation` in `app/app.tsx`. `Stage` scales the 640 by 480 screen with a transform, so a fixed element inside it would be placed against the stage, not the window.

## Design

- `useCycle(count, pageMs, paused)` returns `{ index, step }`; a paused cycle sets no interval.
- `app/dev-controls.tsx` (+ `.module.css`): an `aside` named "Dev controls" with three `Button`s and an `output`, styled with the same tokens as the place picker, fixed in the bottom-left corner.
- `Rotation` holds `paused` and portals `DevControls` into `document.body` when `dev`. `App` takes `dev`, defaulting to `import.meta.env.DEV`, so tests can set it either way.

## Surfaces touched

- `README.md` — the app's paragraph mentions the dev bar.
- `docs/architecture.md` — `cycle.ts` and `dev-controls.tsx`.
