# Plan: Guard the screens

## Technical context

React unmounts the whole root on an uncaught render error; only a class component with `getDerivedStateFromError` catches one. `useLoad` sets a new state object on every load, so its state's identity changes when data reloads.

## Design

- `app/screen-guard.tsx`: an error boundary with `fallback` and `resetKeys`, reset when a key changes by `Object.is`.
- `app/app.tsx`: `<ScreenGuard>` around `<Rotation>`, fallback `<TitleCard status="Weather unavailable">`, reset keys the place and the four loads' states.

## Surfaces touched

- `docs/architecture.md` — `screen-guard.tsx`.
- `docs/testing.md` — its tests.
