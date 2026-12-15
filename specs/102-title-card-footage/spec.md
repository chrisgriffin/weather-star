# Spec: Real time-lapse footage and the broadcasts' fade-in on the title card

## Overview

The title card's background is a flat drawing of a sky, a ridge and water, and everything on it appears at once. The broadcasts opened on real time-lapse footage of clouds drifting over a brown hillside, then swept the warm arc in from the bottom left, faded and scaled "Local Forecast" in, then the logo, held, and faded to black. Replace the drawing with real, freely licensed time-lapse footage, and play that sequence.

## The broadcasts' sequence

Timed from the reference recording's title card, from the cut: the cool arc is there at once; the warm arc sweeps up from the bottom-left corner at about 0.9s over about 0.7s; "Local Forecast" fades in while growing from about 85% at about 1.6s over about 0.9s; the logo does the same from about 1.9s; the card holds until about 4.7s.

## Functional requirements

- FR1: The card plays a muted, looping, inline video behind its arcs, logo and title, hidden from assistive technology, with a poster still; WebM first, MP4 for browsers without it.
- FR2: The footage is public domain or CC0, credited in `app/assets/README.md` with the steps that made it.
- FR3: The warm arc, the title and the logo come in on that sequence, in the `duration.sweep` (700ms) and `duration.reveal` (900ms) tokens with `easing.enter`.
- FR4: `INTRO_MS` holds the card at least a second past the sequence's end.
- FR5: Under reduced motion nothing animates and the video does not autoplay.
- FR6: The drawn scene's color tokens, no longer used, are removed.

## Success criteria

- [ ] The title card's background is a muted, looping time-lapse video of clouds over hills, public domain or CC0, credited in the docs, with a still poster for before it plays.
- [ ] The warm arc sweeps in from the bottom left, then "Local Forecast" fades and scales in, then the logo, in the broadcasts' order and about their timing; the card holds long enough to finish.
- [ ] With reduced motion, everything shows at once and the video does not play.
- [ ] **Runnable:** `npx vitest run app/screens/title-card.test.tsx app/intro.test.ts` passes, and fails on `develop`.
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
