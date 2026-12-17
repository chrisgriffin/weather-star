# Plan: No flash of white text before the loading card

## Design

- `index.html`: a `<style>` at the head's end: `html` in `broadcast-shadow`'s value, `#root > main` hidden. The tokens load with the script, so the value is written out and the test holds it to the token.
- `test-utils/seo.test.ts`: the style's color against `tokens.css`, the description hidden but present.

## Surfaces touched

- `docs/architecture.md` — the description is hidden and the page starts black.
- `docs/testing.md` — the new SEO test.
