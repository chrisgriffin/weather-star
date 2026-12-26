# Plan: Give the token source and names the shape the sibling design systems share

## Design

- `tokens/json/**`: rename in place, aliases included; drop `$extensions.mode` from `color.broadcast.*`.
- `terrazzo.config.mjs`: name the fixed colors once and leave them out of the themed set. `required-modes` keeps every other semantic color.
- `tokens/scripts/tokens.test.mjs`: hold the names, one value per fixed color, and both themes for the rest.
- Stylesheets, contracts and tests: one mapping for one-to-one names; `accent.*`, `danger.*` and `success.*` by hand, by what each use paints.

## Edge cases

- Two tiers cannot hold one id: the primitive `radius.full` becomes `radius.9999` as the semantic takes `radius.full`.
- The badge's `accent`, `success` and `danger` are its `tone` values, a component API, and stay.
- `accent-color` on the settings radio is a fill, so it takes the brand fill, not the focus ring's color.

## Surfaces touched

- `docs/architecture.md` — an example token name
