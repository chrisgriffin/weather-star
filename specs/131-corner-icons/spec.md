# Spec: Subtle icon buttons in the corner, always in sight

## Overview

Chris asked for icons instead of words on the two controls in the window's bottom-right corner, kept in place rather than fading when idle, and then for them to be subtle. Builds on the music's Play/Pause from #125.

## User scenarios

- A viewer sees a faint gear and a faint triangle (or two bars while music plays) in the corner, always there and never covering the picture with a box.
- A pointer over one, or focus on it, brings it up full; a screen reader names each.

## Functional requirements

1. The Settings opener is a gear icon; the music's Play/Pause is a triangle to play, two bars to pause.
2. Each is named "Settings", "Play music" or "Pause music", by `aria-label` and as a tooltip.
3. The corner no longer fades after idle seconds.
4. The icons are bare, in the screen's text color at half opacity, with no background or border; hover or focus brings them to full.
5. Both are the design system's `Button`, in a new `ghost` variant, not a separate app button.
6. The Settings panel closes from an x icon at its top, named "Close settings", in place of the Close button at its foot.

## Success criteria

- [ ] **Runnable:** `npx vitest run components/button app/music app/settings-panel` passes.
- [ ] The Settings opener is a gear icon and the music's Play/Pause a triangle or two bars, each named "Settings", "Play music" or "Pause music" for screen readers and as a tooltip.
- [ ] The corner no longer fades when idle.
- [ ] The icons are bare (no background or border) at half opacity, full on hover or focus.
- [ ] An x icon at the Settings panel's top closes it, and is its only close button.
