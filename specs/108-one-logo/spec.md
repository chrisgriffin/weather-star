# Spec: One logo, box and text, in Roboto Condensed Black on every screen

## Overview

#107's logo missed: Archivo isn't the reference's face, the frame's box is drawn apart from the title card's with different proportions, and the text sits against the white ring. Make the logo one thing, box and text, drawn the same on every screen and scaled by its slot. Set it in Roboto Condensed Black, the web face closest to the reference's Helvetica Condensed Black, with clear space inside the ring.

## Success criteria

- [ ] `app/logo.tsx` draws the whole logo, box and text, in `em`; the frame's slot and the title card's only place and size it, at the same proportions.
- [ ] `font-family.logo` is Roboto Condensed at weight 900, loaded by the app's page and the Storybook.
- [ ] The widest line sits clear of the white ring on both screens.
- [ ] **Runnable:** `npx vitest run app/app.test.tsx test-utils/frame-look.test.ts components/broadcast-frame` passes, and fails on `develop`.
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
