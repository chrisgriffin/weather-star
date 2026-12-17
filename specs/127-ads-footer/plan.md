# Plan: Funnier ads, and a footer crediting Chris Griffin

## Technical context

Vite 8, React 19, TypeScript, CSS Modules, Vitest with jsdom; stylesheets hold to the `--ws-*` tokens.

## Design

- `app/ads.ts`: twelve new ads, same shape and number range; the ticker is unchanged.
- `app/footer.tsx` and `footer.module.css`: a `<footer>` fixed in the bottom-left corner, styled like the corner controls (raised surface, default border, `radius.md`, `font-size.xs`).
- `app/stage.tsx`: the screen fills the window less a 32px strip at its foot (`FOOTER_STRIP`), and the footer sits in that strip, so it never covers the bar; `app/footer.test.tsx` holds the footer's box inside it.
- `app/app.tsx`: renders `<Footer />` after the stage.
- `app/dev-controls.module.css`: the dev bar moves up three insets so it clears the footer.

## Surfaces touched

- `README.md` — the ads' tone and the footer.
- `docs/architecture.md` — `footer.tsx`, the dev bar above it, the ads written for laughs.
- `docs/testing.md` — the new ads test and `app/footer.test.tsx`.
