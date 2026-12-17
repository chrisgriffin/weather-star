# Tasks: Match the broadcasts: panel edge glow, edge-to-edge radar, solid radar blobs

## Foundational

- [x] T001 Write `app/radar/smooth.test.ts`: classification of real NEXRAD tile colors, speckle dropped, gaps filled, levels nested.
- [x] T002 `app/radar/smooth.ts`: `radarLevel` and `smoothRadar`.

## User story: panel glow

- [x] T003 `tokens/json/semantics/color.json`: `panel-glow`, drop `panel-shade`.
- [x] T004 `components/broadcast-frame/broadcast-frame.module.css`: inset glow, no border or drop shadow; no line atop the bar; `test-utils/frame-look.test.ts` holds all three.

## User story: edge-to-edge radar

- [x] T005 `BroadcastFrame` `bleed` prop, its test, contract, Code Connect and story.
- [x] T006 `app/radar/map.ts`: `MAP` 640 by 336; `app/app.tsx` passes `bleed` for Local Radar.

## User story: solid radar

- [x] T007 `app/screens/local-radar.tsx`: a canvas per frame, drawn from the smoothed tiles; tests updated.

## Surfaces

- [x] T008 Contract and Code Connect: `bleed` prop.
- [x] T009 Tokens: `panel-glow` added, `panel-shade` removed.
- [x] T010 `docs/architecture.md`, `docs/testing.md`: the smoothing and its test.
- [x] T011 No fleet surface: recorded in the PR body.
