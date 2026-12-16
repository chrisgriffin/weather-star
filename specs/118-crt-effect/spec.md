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
3. The screens are drawn through an SVG filter (`app/crt-signal.tsx`) that models the analog signal: a sideways smear, red and blue landing 0.5px either side of green, each line wandering sideways up to 1px with noise that changes every 0.5s (held still under reduced motion), a bloom on the brights, and a lift that makes up for the mask. Over them, an aperture-grille phosphor mask (red, green and blue stripes every 3px, with a dark row every 3px) is multiplied in, then faint grain.
4. The darkened edges are a radial gradient, clear at the center and dark at the edges.
5. A hum bar rolls from above the picture to below it every eight seconds. It is a faint bright band with a fainter dark one trailing it, streaked by noise along the lines. Its pace is uneven: it goes quickly, slows, nearly stops, then catches up, easing into and out of each stretch on an S-curve so the pace changes smoothly. Its brightness wavers between 55% and full every 1.7s without ever flashing, and its streaks drift along the lines every 3.1s. The three cycles are out of step. Under reduced motion it is hidden.
6. The layer takes no clicks and is hidden from assistive technology.
7. A `crt` setting, `on` by default, is saved with the other settings, and the Settings panel offers it as the "CRT effect" choice (On or Off).
8. Every color and duration is a semantic token.

## Success criteria

- [ ] Every screen, the title card included, is seen through a phosphor mask (red, green and blue stripes, dark rows between lines), at any window size.
- [ ] The picture reads as an analog signal: edges fringe red and blue, lines smear and wander sideways, and brights bloom.
- [ ] It holds the frame rate it has with the effect off.
- [ ] The picture darkens toward its edges and corners, as a CRT's tube did.
- [ ] A hum bar rolls down the picture every eight seconds at an uneven pace, wavering and streaked, never passing the same way twice; under reduced motion it does not show.
- [ ] The layer takes no clicks, is hidden from assistive technology, and covers nothing outside the screen (the Settings control and the dev bar stay clear).
- [ ] Settings has a "CRT effect" choice, On by default; Off removes the layer at once and stays off on the next visit.
- [ ] Every color and duration it uses is a semantic `--ws-*` token.
- [ ] **Runnable:** `npx vitest run app/stage.test.tsx app/settings.test.ts app/settings-panel.test.tsx app/app.test.tsx` passes.
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
