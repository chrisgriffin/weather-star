# Plan: A Fullscreen button between Play/Pause and Settings

- `app/icons.tsx`: `FullscreenIcon` and `ExitFullscreenIcon`, four stroked corners out and in.
- `app/fullscreen.tsx`: `FullscreenButton`, a ghost `Button` that follows `fullscreenchange` and calls `requestFullscreen`/`exitFullscreen`; null when `fullscreenEnabled` is false.
- `app/app.tsx`: the Settings panel's `beside` holds the music button, then the fullscreen button.

## Surfaces touched

- `README.md` — the corner's icons include Fullscreen.
- `docs/architecture.md` — `app/fullscreen.tsx` described beside the music button.
- `docs/testing.md` — a line for `app/fullscreen.test.tsx`.
