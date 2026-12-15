# Plan: Real time-lapse footage and the broadcasts' fade-in on the title card

## Design

- `app/assets/`: the footage as WebM (about 260KB) and MP4 (about 450KB) and a JPEG poster, imported so Vite hashes them; `types/vite-env.d.ts` declares the three extensions.
- `title-card.tsx`: a `<video>` replaces the SVG's sky, clouds, ridge and water; the SVG keeps the two arcs. `autoPlay` is off under reduced motion, read with `usePrefersStill`, moved from `ticker.tsx` to `app/reduced-motion.ts` so both share it.
- `title-card.module.css`: `sweep` and `reveal` keyframes on the warm arc, the title and the logo, delayed 900, 1600 and 1900ms; none under reduced motion.
- Tokens: primitives `duration.700` and `duration.900`, semantics `duration.sweep` and `duration.reveal`; the five `broadcast.scene-*` colors of the drawing go.
- `intro.ts`: `INTRO_MS` 3000 → 4500.

## Surfaces touched

- `docs/architecture.md` — the title card's footage and sequence, `reduced-motion.ts`.
- `docs/testing.md` — the title card's new tests.
- `README.md` — the title card's description, if it names the drawing.
