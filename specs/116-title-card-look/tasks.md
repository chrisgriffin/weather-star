# Tasks: The title card's arcs, title and logo carry the broadcasts' shading

## Foundational

- [x] T001 Add the primitives and semantics in `tokens/json/primitives/color.json` and `tokens/json/semantics/color.json`

## Title card

- [x] T002 Fill the warm arc with a radial gradient and the cool arc with a vertical one in `app/screens/title-card.tsx` and `title-card.module.css`
- [x] T003 Raise the title with a stepped edge and a soft shadow in `app/screens/title-card.module.css`
- [x] T004 Shade the logo box in `app/logo.module.css`
- [x] T005 Test the gradients, stops and filter in `app/screens/title-card.test.tsx`, and the logo's background in `app/app.test.tsx`

## Surfaces

- [x] T006 `docs/architecture.md`: the title card and the logo
- [x] T007 `docs/testing.md`: the title card test
- [x] T008 `public/og-image.png`: retake the title card screenshot
- [x] T009 Give both arcs a soft drop shadow in `app/screens/title-card.module.css`, with `scene-arc-shadow` over a new `shade.500` primitive, and test it
