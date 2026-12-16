# Plan: The display looks like it plays on a CRT television

## Technical context

`app/stage.tsx` scales one `.screen` div to the window and sizes it with `--screen-width` and `--screen-height`. The settings live in `app/settings.ts` (saved in `localStorage`) and are shown in `app/settings-panel.tsx` as radio groups.

## Design

- In `Stage`, the children are wrapped in `.picture` (`isolation: isolate`), followed by an `aria-hidden` `.crt` div. A new `crt` prop (default `true`) controls whether that div is drawn.
- `.crt` is absolutely positioned at the screen's size, with `pointer-events: none`. Its background is a 2px `repeating-linear-gradient` scanline plus a `radial-gradient` that darkens the edges.
- `.signal` wraps the picture and takes `filter: url(#<id>)`, naming the `CrtSignal` filter `Stage` draws beside it (its `id` from `useId`). `.mask` multiplies the aperture grille in, with phosphor tokens `crt-phosphor-red`, `crt-phosphor-green`, `crt-phosphor-blue` and `crt-mask-gap` over the new `phosphor.*` primitives. `.crt` keeps the vignette, the grain and the band.
- `.crt::before` is the grain: an inline `feTurbulence` SVG (`baseFrequency 0.9 0.08`, desaturated), at 5% opacity with `overlay` blending, drawn 64px past the picture and jumping through four held positions in `duration.grain` (300ms, linear, the holds in the keyframes).
- The hum bar is three nested elements in `.crt`, one motion each (the token linter can't check a list of animations): `.hum` rolls at an uneven pace (`duration.roll`), eased on `easing.roll-pace` (`curve.sway`, `cubic-bezier(0.45, 0, 0.55, 1)`), `.humWaver` wavers (`duration.roll-flicker`, 1700ms) and `.humStreaks` drifts its noise mask (`duration.roll-drift`, 3100ms). Its colors are `crt-roll` and `crt-roll-shadow` (over `black-alpha.10`).
- Tokens:
  - primitives `black-alpha.45`, `white-alpha.6` and `duration.8000`
  - semantics `broadcast.crt-vignette` and `crt-roll`, `duration.roll`, `easing.roll` (linear), `duration.grain` and `easing.grain`
- `Settings.crt` takes `"on" | "off"`, read back the same way as the other two choices. The panel adds a "CRT effect" choice, and `App` passes `crt={settings.crt === "on"}` to `Stage`.

## Surfaces touched

- `docs/architecture.md`: the stage's CRT layer and the third setting.
- `docs/testing.md`: the stage, settings and app tests.
- `README.md`: the Settings panel's description.
