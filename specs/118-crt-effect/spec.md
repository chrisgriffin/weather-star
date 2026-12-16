# Spec: The display looks like it plays on a CRT television

## Overview

A layer laid over the whole screen makes the display look like a 1990s CRT television: scanlines, edges darkened as a tube's were, and a faint bright band rolling slowly down. The viewer can turn it off in the Settings panel.

## User scenarios

- A viewer opens the app and sees every screen, the title card included, through the CRT layer at any window size.
- A viewer who asks for reduced motion still sees the scanlines and the darkened edges, but not the rolling band.
- A viewer turns the effect off under Settings → CRT effect. It disappears at once and stays off on the next visit.

## Functional requirements

1. The layer sits inside the scaled screen, after the screens, and is sized to the screen. It covers no part of the window outside the screen.
2. The screens render in their own stacking context, so the layer stays above every screen.
3. The screens are drawn through an SVG filter (`app/crt-signal.tsx`) that models the tube's light: each line softened sideways by under half a pixel, then a tight bloom (2px) and a wide halo (12px) added in linear light. It has no moving steps and no color fringe, which cost the frame rate and blurred small text. Over the screens, an aperture-grille phosphor mask (red, green and blue stripes, each one window pixel wide at any scale, and soft scanlines every 2px of the screen) is laid on with overlay blending, so white text stays solid, then faint grain.
4. The darkened edges are a radial gradient, clear over the middle 72% and dark at the edges. The tube's face has rounded corners (`radius.tube`), black outside them, and shade just inside its edge.
5. A hum bar rolls from above the picture to below it. It is a faint bright band with a fainter dark one trailing it, streaked by noise along the lines, and the streaks drift every 3.1s. `app/hum-bar.ts` rolls it at random. Each stretch goes 25–120% of the bar's height in 0.7–2.6s; one in five is a hesitation of at most 8% in 0.6–1.6s. Each stretch eases in and out on the `easing.roll-pace` S-curve. Off the bottom, the bar waits up to 4s before it comes in at the top. Its brightness wanders at random between 50% and full. Under reduced motion it is hidden and nothing runs.
6. The layer takes no clicks and is hidden from assistive technology.
7. A `crt` setting, `on` by default, is saved with the other settings, and the Settings panel offers it as the "CRT effect" choice (On or Off).
8. Every color and duration is a semantic token.

## Success criteria

- [ ] Every screen, the title card included, is seen through a phosphor mask (red, green and blue stripes, soft scanlines), at any window size.
- [ ] The picture glows as a tube did: bright text and graphics bloom and throw a soft halo, and the dark ground stays dark.
- [ ] Every screen's text is legible with the effect on, the smallest forecast text included, in a 1024 by 700 window.
- [ ] It holds the frame rate it has with the effect off.
- [ ] The picture darkens toward its edges, and its corners are rounded, as a CRT's tube's were.
- [ ] A hum bar rolls down the picture at random (stretches of random distance and pace, hesitations, a random wait between passes), its brightness wavering at random and its streaks drifting, so it never passes the same way twice; under reduced motion it does not show.
- [ ] The layer takes no clicks, is hidden from assistive technology, and covers nothing outside the screen (the Settings control and the dev bar stay clear).
- [ ] Settings has a "CRT effect" choice, On by default; Off removes the layer at once and stays off on the next visit.
- [ ] Every color and duration it uses is a semantic `--ws-*` token.
- [ ] **Runnable:** `npx vitest run app/stage.test.tsx app/settings.test.ts app/settings-panel.test.tsx app/app.test.tsx` passes.
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
