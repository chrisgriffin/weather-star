# Plan: Align every screen's layout with the broadcasts

## Technical context

CSS Modules on semantic tokens; jsdom lays nothing out, so `test-utils/frame-look.test.ts` and a new `test-utils/screen-look.test.ts` read the stylesheets, and behavior (paging, the radar tone, word sizing) is tested in the DOM.

## Design

- Tokens: `inset.2xl`, `3xl`, `4xl` (48, 56, 64; primitive `space.14`), `line-height.broadcast` (1.11), and colors `radar-band-start`/`-end` (new `lavender` primitives), `travel-edge`/`-middle`, `day-edge`, `day-low`; `broadcast.ticker` moves to the panel's blue.
- `BroadcastFrame`: rows 88 / 1fr / 83; `tone` and `lead` props; the empty subtitle span is no longer rendered.
- `app/wrap.ts`: greedy word wrap, shared by the Local Forecast's pages and the Extended Forecast's word sizing.
- `app/screens/local-forecast.tsx`: `forecastPages` returns pages of lines; the panel renders one page.
- `app/radar/map.ts`: `MAP` 640 by 372; `cities.ts` drops the legend's box; `RadarLegend` goes in the frame's clock slot.

## Surfaces touched

- Tokens — the new spacing, line-height and color tokens.
- `broadcast-frame.contract.json`, `broadcast-frame.figma.tsx`, stories — `tone`, `lead`, the new bindings.
- `README.md` — the broadcast-frame row.
- `docs/architecture.md` — the screens' measure, paging, the radar tone and map size.
- `docs/testing.md` — the new and changed tests.
