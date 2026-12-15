# Plan: Logo box in the era's cable-logo style

## Design

- Tokens: primitives `font-family.archivo` and `font-weight.900`; semantics `font-family.logo` and `font-weight.black`.
- `app/logo.module.css`: the three lines centered, uppercase, `font-stretch: 75%`, set close; `app.tsx`'s lines lose their size classes.
- The frame's and the title card's `.logo` box: the logo typeface and weight, a blue `outline` outside the white border; the frame's contract follows its typography.

## Surfaces touched

- `index.html`, `.storybook/preview-head.html` — the Archivo font link (the CLAUDE.md coupling for a new font family).
- `components/broadcast-frame/broadcast-frame.contract.json` — the logo's font tokens.
- `docs/architecture.md` — how the logo is set.
