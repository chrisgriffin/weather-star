# Spec: Give the token source and names the shape the sibling design systems share

## Overview

Every token takes the name its role has in the sibling systems, and every use moves with it. Nothing on screen changes.

## Requirements

- Primitives are named by value: `spacing.<px>`, `radius.<px>`, `easing.<shape>`.
- `accent.*`, `danger.*` and `success.*` become `fg`, `surface` and `border` tokens, each use taking the one for what it paints.
- `bg` is the page and `surface` is what sits on it. The focus ring's color is `color.focus-ring.color`.
- Border widths are `border-width.*`; the round radius is `radius.full`; the fixed-width face is `font-family.monospace`; line heights are `flat`, `heading`, `body`; the enter curve is `easing.entrance`.
- A `color.broadcast.*` token has one value. The theme check covers every other semantic color, and a test fails when a broadcast color takes a second value.
- Out of scope, for the shared build: the five primitives with alpha baked in, text style composites, reading folders below a tier, and refusing one id in two files of a tier.

## Success criteria

- [ ] The token JSON follows the shared shape: spacing, radius and easing primitives are named by value, roles use the shared names (`bg` is the page, `surface` sits on it, `fg`, `surface` and `border` each have a `primary`), and a broadcast color, which is the same in both themes, has one value.
- [ ] No old token name is left in the token JSON, CSS, components, contracts, stories, tests, docs, skills or scripts; the pull request pastes the search.
- [ ] Every custom property keeps its value in both themes with names mapped, and every Storybook story renders the same in both themes; the pull request pastes both comparisons.
- [ ] The drift gate's result, health score and counts stay the same or get better, with no exemption added and no check loosened.
- [ ] **Runnable:** `npm run build:tokens && grep -q -- '--ws-color-surface-primary-default:' tokens/css/tokens.css && ! grep -qE -- '--ws-(color-(accent|danger|success|bg-canvas)|border-(default|strong|heavy|logo)|radius-pill)' tokens/css/tokens.css` exits 0 (it exits 1 on develop).
