# Plan: Give the Current Conditions screen its broadcast look

## Technical context

- Cut from #44's head (`bd7e66e`): the frame, the screen and the NWS client are #44's and have not merged.
- The look is from a 1994 tape of the local forecast: frames pulled at each scene change, read for the frame, the panel, the icons and the type. Nothing is copied from it: no network name or mark, and the icons are drawn here.

## Design

- **Frame.** `grid-template-columns: minmax(0, 1fr)`, so a row's content never widens the frame, and the bottom bar's child ends in an ellipsis. The backdrop runs sky-top → sky-bottom → glow, so the sides beside the panel glow orange. The header band is a 100° gradient, orange to magenta, with a hard stop that makes the diagonal. The panel gets a light top and left border, a dark bottom and right one, and a drop shadow. A `logo` slot is a rounded box at the left of the header.
- **Icon.** `components/condition-icon`: one SVG on a 64 grid built from a sun, a moon, stars and a cloud, every fill and stroke a `--ws-color-broadcast-icon-*` token. `role="img"`, named by `CONDITION_LABELS` unless given a `label`. The screen passes `aria-hidden`, since the words above it already name the sky.
- **Data.** `nws.ts` maps the observation icon's code (`.../day/sct`) to a condition and a day or night flag. With no icon, the densest cloud layer gives the condition, and 6 PM to 6 AM local is night. It then fetches `/observations?end=<latest − 3h>&limit=1` and compares pressures with a 0.02 inHg threshold. Any failure there leaves the trend null.
- **Screen.** Sky words fall back to the icon's word, the icon sits under them, the pressure gets ↑ or ↓, and the bottom bar names the place, not the station.
- **Tokens.** Primitives `color.orange.500`, `color.magenta.600`, `color.navy.600`, `color.sky.400` and `font-family.condensed` (Roboto Condensed, which replaces `font-family.pixel`). Semantics: `color.broadcast.{glow, panel-light, panel-shade, logo, logo-edge, icon-*}`, with `panel-edge` retired and `band-start` and `band-end` re-pointed.

## Surfaces touched

- `index.html` and `.storybook/preview-head.html` — the Roboto Condensed link replaces VT323, per the font coupling in `CLAUDE.md`.
- `README.md` — the `broadcast-frame` row names the logo box and bevel; a `condition-icon` row.
- `docs/architecture.md` — the app's logo placeholder and icon, the client's sky and pressure trend, and the new component.
- `docs/testing.md` — the icon's axe coverage and the client's new tests.
- No fleet-surface row applies: no workflow, trigger or cron, no required check name, no secret. Cost: one more API call per reload (every ten minutes per open page).
