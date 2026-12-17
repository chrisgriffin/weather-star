# Tasks: The display looks like it plays on a CRT television

## Foundational

- [x] T001 Add the CRT color and motion tokens in `tokens/json/`

## CRT layer

- [x] T002 Lay `.crt` over the screen in `app/stage.tsx` and `app/stage.module.css`: scanlines, darkened edges and the rolling band, none of the band under reduced motion
- [x] T003 Test the layer's place, ARIA, clicks and styles in `app/stage.test.tsx`

## Setting

- [x] T004 Add `crt` to `app/settings.ts` and the "CRT effect" choice to `app/settings-panel.tsx`, and pass it to `Stage` in `app/app.tsx`
- [x] T005 Test it in `app/settings.test.ts`, `app/settings-panel.test.tsx`, `app/stage.test.tsx` and `app/app.test.tsx`

## Surfaces

- [x] T006 `docs/architecture.md`: the CRT layer and the third setting
- [x] T007 `docs/testing.md`: the tests
- [x] T008 `README.md`: the Settings panel
- [x] T009 Make the scanlines imperfect: soft lines, 7px and 13px beats, and moving grain in `app/stage.module.css`, with `duration.grain` and `easing.grain`, and test them
- [x] T010 Replace the drawn scanlines with an analog signal filter (`app/crt-signal.tsx`: smear, convergence fringe, line wander, bloom, lift) and an aperture-grille phosphor mask, drop the unused `crt-scanline` token, and test both (`app/crt-signal.test.tsx`, `app/stage.test.tsx`)
- [x] T011 Tone the effect down: a lighter mask, smaller fringe, smear and wander, a softer glow, lift, grain and vignette
- [x] T012 Make the rolling band a hum bar: uneven pace, a trailing dark band, wavering brightness and drifting streaks on out-of-step cycles, in `app/stage.tsx` and `app/stage.module.css`, and test it
- [x] T013 Ease the hum bar's roll on an S-curve (`easing.roll-pace` over a new `curve.sway`) so its pace changes smoothly, and test it
- [x] T014 Roll the hum bar and waver its brightness at random from `app/hum-bar.ts` instead of fixed keyframes, drop the unused roll and flicker durations, and test it in `app/hum-bar.test.tsx`
- [x] T015 Rework the look for glow and legibility: bloom and halo in linear light, no color fringe or line wander, an overlaid mask one window pixel to a stripe, and the tube's rounded face, holding the frame rate, and test it
