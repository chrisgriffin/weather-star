# Tasks: Remove every copied block of code jscpd finds

- [x] T001 `app/visually-hidden.module.css`: the one `.hidden` rule; the ticker, title card and travel forecast import it and drop their copies.
- [x] T002 `app/raised-panel.module.css`: the shared panel declarations; dev controls and the settings dialog `composes` them.
- [x] T003 `app/app.test.tsx`, `app/cycle.test.ts`, `app/music.test.tsx`: one helper per copied setup.
- [x] T004 `app/weather/forecast.test.ts`, `nws.test.ts`, `use-load.test.tsx`, `use-location.test.ts`: one helper per copied setup.
- [x] T005 `test-utils/repo-file.ts`: the repo-file reader `app-name.test.ts` and `seo.test.ts` share.
- [x] T006 jscpd finds no clone; `npm run verify` and Knip are green.
