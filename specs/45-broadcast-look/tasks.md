# Tasks: Give the Current Conditions screen its broadcast look

## Setup

- [x] T001 Run the runnable line on #44's head: `npx vitest run components/condition-icon` exits 1.

## Frame

- [x] T002 Tokens: the new primitives and `color.broadcast.*` semantics; Roboto Condensed for `font-family.broadcast`.
- [x] T003 `broadcast-frame`: the column fix, the ticker ellipsis, the glow, the diagonal band, the bevel and shadow, and the `logo` slot; its contract, test, story (`LongTicker`) and Code Connect.

## Icon

- [x] T004 `condition-icon`: component, stylesheet, contract, story with every condition, test with axe on each, Code Connect.

## Data and screen

- [x] T005 `nws.ts`: sky from the icon code or the cloud layers; pressure trend from the reading three hours earlier; tests on canned responses.
- [x] T006 The screen: the icon, the icon's word when the station has none, the trend arrow; the app's logo placeholder and the place in the bottom bar; tests.

## Surfaces

- [x] T007 `index.html` and `.storybook/preview-head.html`: the Roboto Condensed link.
- [x] T008 `README.md`: the frame's row and a `condition-icon` row.
- [x] T009 `docs/architecture.md`: the logo, the icon, the sky and the trend.
- [x] T010 `docs/testing.md`: the icon's axe coverage and the client's new tests.
- [x] T011 Cost and check names: one more API call per reload; no check name changes.
- [x] T012 `npm run verify` exits 0 and the runnable line exits 0.
