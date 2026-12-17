# Plan: Background music with a Play/Pause button

## Technical context

Vite 8, React 19, TypeScript, CSS Modules, Vitest with jsdom. The app imports media from `app/assets/` so Vite hashes and serves it (`types/vite-env.d.ts` types the imports).

## Design

- `app/assets/music/`: the ten tracks, `01-…` to `10-…`, MP3 at 96 kbps (about 19 MB together).
- `app/music.ts`: `TRACKS` and `useMusic(tracks, createPlayer)`. One `Audio` for the page's life. It plays the first track on mount; on `ended` it moves to the next, wrapping. A rejected `play()` adds capture listeners for `click` and `keydown` that retry once, ignoring a press on the element marked `data-music-button`. `playing` follows the element's `play`/`pause` events, so the button never claims Pause over silence. `toggle()` pauses, or plays from inside the click, which counts as the gesture.
- `app/icons.tsx`: gear, play and pause icons on a 24-unit grid in `currentColor`, hidden from assistive technology.
- `app/corner-button.tsx`: an icon-only button named by `aria-label` and `title`, solid on the raised surface.
- `app/music-button.tsx`: a corner button, "Play music" (triangle) or "Pause music" (two bars), marked `data-music-button`.
- `app/settings-panel.tsx`: the opener is a gear corner button and no longer fades when idle; a `beside` slot in it (a flex row) and the credit line above the actions.
- `app/app.tsx`: calls `useMusic()` and passes the button as `beside`.
- `vitest.setup.ts`: jsdom has no media playback, so `play` resolves and `pause` does nothing on every media element.

## Surfaces touched

- `README.md` — the music and its button in the app's description; Settings now credits it.
- `docs/architecture.md` — `music.ts`, `music-button.tsx` and the credit in the panel.
- `docs/testing.md` — what `app/music.test.tsx` covers, and the media stand-in in `vitest.setup.ts`.
- `app/assets/README.md` — the tracks' source, license and how they were encoded.
- `index.html` and `public/llms.txt` — the crawler description names the music.
- Vault note `Areas/CGIO/weather-star.md` § Music candidates — already holds the picks; recorded in the PR body.
