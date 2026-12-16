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
3. The scanlines are one soft dark line every two of the screen's pixels, made uneven by a lighter line every 7px and a darker one every 13px, and by grain stretched along the lines that jumps to a new place four times every 300ms (held still under reduced motion).
4. The darkened edges are a radial gradient, clear at the center and dark at the edges.
5. A band, a fifth of the picture's height, rolls from above the picture to below it every eight seconds at an even speed. Under reduced motion it is hidden.
6. The layer takes no clicks and is hidden from assistive technology.
7. A `crt` setting, `on` by default, is saved with the other settings, and the Settings panel offers it as the "CRT effect" choice (On or Off).
8. Every color and duration is a semantic token.

## Success criteria

- [ ] Every screen, the title card included, shows scanlines one line every two of the screen's pixels, at any window size.
- [ ] The scanlines are imperfect: neighbors differ in darkness, and grain runs along them.
- [ ] The picture darkens toward its edges and corners, as a CRT's tube did.
- [ ] A faint bright band rolls down the picture every eight seconds; under reduced motion it does not show.
- [ ] The layer takes no clicks, is hidden from assistive technology, and covers nothing outside the screen (the Settings control and the dev bar stay clear).
- [ ] Settings has a "CRT effect" choice, On by default; Off removes the layer at once and stays off on the next visit.
- [ ] Every color and duration it uses is a semantic `--ws-*` token.
- [ ] **Runnable:** `npx vitest run app/stage.test.tsx app/settings.test.ts app/settings-panel.test.tsx app/app.test.tsx` passes.
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
