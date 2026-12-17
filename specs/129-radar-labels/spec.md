# Spec: Larger city labels on Local Radar, as the broadcasts' maps set them

## Overview

Chris compared Local Radar with a broadcast regional map: there, each city's name is large, with its temperature and a big sky icon below. Ours are small (20px text, 32px icons) and in the wrong face: the broadcasts' lettering is tall and tightly set, with feet on some letters (i, l, r, 1) as Courier has, but not on others. Set them larger in a face like that, not Courier itself, and keep the labels from overlapping.

## User scenarios

- A viewer on Local Radar reads each city's name, temperature and sky at a glance, as on the broadcasts' maps.

## Functional requirements

1. A city's name and temperature are set at `font-size.3xl` in `font-family.map`: Ubuntu Mono Bold, tracked in by 0.06em.
2. Its sky icon is 56px, about twice the text's height.
3. `cities.ts` spaces labels by a box that matches these sizes, so labels never overlap and fewer cities fit when they would.

## Success criteria

- [ ] **Runnable:** `npx vitest run app/radar app/screens/local-radar` passes.
- [ ] A city's name and temperature are set at `font-size.3xl` (30px on a 640 by 480 screen) in Ubuntu Mono Bold, tracked in by 0.06em, and its icon at 56px, up from 20px VT323 and 32px.
- [ ] The label box `cities.ts` spaces labels by matches the stylesheet's sizes, so no two labels overlap.
