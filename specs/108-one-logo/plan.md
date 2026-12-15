# Plan: One logo, box and text, in Roboto Condensed Black on every screen

- `app/logo.tsx` and `app/logo.module.css`: the box, ring, rim, shadow and text, all in em; fills its slot.
- Slots: the frame's 104 by 82 at `font-size.xl`, the title card's 156 by 123 at `font-size.3xl`, both 5.2 by 4.1 em.
- Tokens: `font-family.roboto-condensed` replaces `font-family.archivo`.

## Surfaces touched

- `index.html`, `.storybook/preview-head.html` — the font link.
- `components/broadcast-frame/broadcast-frame.contract.json` — the logo slot binds only its font size.
- `docs/architecture.md` — the logo.
