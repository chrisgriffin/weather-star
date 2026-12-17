# Tasks: Background music with a Play/Pause button

## Setup

- [x] T001 Encode the ten picked tracks at 96 kbps into `app/assets/music/` and type `*.mp3` imports in `types/vite-env.d.ts`

## Build

- [x] T002 `app/music.ts`: the track list and `useMusic`, on from the start, in order and looping, retried on the first gesture when held
- [x] T003 `app/music-button.tsx`: Play/Pause, named for what a press does
- [x] T004 `app/settings-panel.tsx`: the `beside` slot in the opener and the music credit; `app/app.tsx` wires both
- [x] T012 `app/icons.tsx` and `app/corner-button.tsx`: gear, play and pause icons; the corner stays in sight; tests in `app/music.test.tsx` and `app/settings-panel.test.tsx`
- [x] T005 Tests: `app/music.test.tsx`, the credit and slot in `app/settings-panel.test.tsx`, the music starting in `app/app.test.tsx`; the media stand-in in `vitest.setup.ts`

## Surfaces

- [x] T006 `README.md`: the music, its button and the credit
- [x] T007 `docs/architecture.md`: `music.ts`, `music-button.tsx` and the credit
- [x] T008 `docs/testing.md`: the music tests and the media stand-in
- [x] T009 `app/assets/README.md`: the tracks' source, license and encoding
- [x] T010 `index.html` and `public/llms.txt`: name the music
- [x] T011 Vault note § Music candidates: recorded in the PR body
