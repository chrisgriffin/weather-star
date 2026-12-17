# Spec: Larger city labels on Local Radar, as the broadcasts' maps set them

## Overview

Chris compared Local Radar with a broadcast regional map: there, each city's name is large, with its temperature and a big sky icon below. Ours are small (20px text, 32px icons). Set them larger in the screen's broadcast face, and keep the labels from overlapping.

## User scenarios

- A viewer on Local Radar reads each city's name, temperature and sky at a glance, as on the broadcasts' maps.

## Functional requirements

1. A city's name and temperature are set at `font-size.3xl`.
2. Its sky icon is 56px, about twice the text's height.
3. `cities.ts` spaces labels by a box that matches these sizes, so labels never overlap and fewer cities fit when they would.

## Success criteria

- [ ] **Runnable:** `npx vitest run app/radar app/screens/local-radar` passes.
- [ ] A city's name and temperature are set at `font-size.3xl` (30px on a 640 by 480 screen) and its icon at 56px, up from 20px and 32px.
- [ ] The label box `cities.ts` spaces labels by matches the stylesheet's sizes, so no two labels overlap.
