# Plan: Open on a Local Forecast title card while the weather loads

## Design

- **Card.** `app/screens/title-card.tsx` and `.module.css`: a 640 by 480 screen, the same size `Stage` scales. An inline SVG draws the scene (sky gradient, blurred clouds, ridge, water, the two arcs); its fills and stop colors are classes in the stylesheet, so they stay tokens. The logo box repeats the frame's logo look. The title is two lines of silver gradient text with a dark drop shadow. A visually hidden `role="status"` line says what is loading.
- **Hold.** `app/intro.ts`: `useIntro(loading, introMs)` is true while `loading`, and for `introMs` after `loading` last turned true; a new place restarts it because `useLoad` returns to loading.
- **App.** `App` takes `introMs` (default 3000) and renders the card in the `Stage` in place of the frame while the intro holds. Tests pass `introMs={0}`.
- **Tokens.** New primitives `color.slate.400`, `color.slate.700`, `color.sand.100`, `color.brown.500`, `color.brown.700` and `font-family.goudy`; new semantics `color.broadcast.scene-{sky, cloud, ridge, ridge-shade, water, arc-warm, arc-cool}`, `color.broadcast.title-card-{light, dark}` and `font-family.display`.

## Surfaces touched

- `index.html` and `.storybook/preview-head.html` — the Goudy Bookletter 1911 link, per the font coupling in `CLAUDE.md`.
- `README.md` — the app opens on the title card.
- `docs/architecture.md` — the title card and its hold.
- `docs/testing.md` — the title card and intro tests; the app tests skip the hold.
- No fleet-surface row applies: no workflow, trigger or cron, no required check name, no secret, no new network call beyond the font.
