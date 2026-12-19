# Plan: Faster first load

## Design

- `app/music.ts`: the real player is an `Audio` with `preload = "none"`, exported as `createAudio` so a test can check it. `play()` loads the track when sound is allowed.
- `app/weather/nws.ts`: `loadPoint` keeps each point's promise in a map, per fetch function so tests stay apart, and drops a promise that rejects.

## Surfaces touched

- `docs/architecture.md`: the music line and the `nws.ts` row say what changed.
- `docs/testing.md`: the music tests' row names the new check.
