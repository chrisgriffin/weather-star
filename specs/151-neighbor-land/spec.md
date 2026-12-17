# Spec: Local Radar: Canada and Mexico drawn as land, not water

## Overview

The Local Radar map draws only the US states as land, so near a border Canada, Mexico and the islands off Florida show as water. Every country's land near the map is drawn as the states' is, with the national borders as lines.

## User scenarios

- A viewer in Detroit, Buffalo or Seattle sees Canada as land across the border.
- A viewer in El Paso or San Diego sees Mexico as land.
- A viewer on the coast still sees the ocean as water.

## Functional requirements

- FR-1: The basemap's land includes the other North American countries' polygons near the map, from Natural Earth's 1:50m countries (`sane-topojson`'s North America file), under the states.
- FR-2: The lines between countries near the map are drawn with the state lines.
- FR-3: Natural Earth's lakes are drawn over the land as water, since a country's outline runs through a lake (the Great Lakes).
- FR-4: Polygons far from the map are left out, one polygon at a time, so a big country costs only its nearby parts.
- FR-5: Where the Census states and Natural Earth's neighbors part along a US border, Natural Earth's own US outline fills the seam as land, drawn only in a band along the border so its coarser coast never shows across a bay.

## Success criteria

- [ ] **Runnable:** `npx vitest run app/radar/basemap` passes.
- [ ] Around Detroit, El Paso and San Diego the basemap's land covers a point inside Canada or Mexico (`app/radar/basemap.test.ts`).
- [ ] Off San Diego the ocean, and Lake Erie on Canada's side, are still water.
- [ ] In headless screenshots of the build's radar for Detroit, El Paso, Seattle and San Diego, Canada and Mexico are land, with no water slivers along the border.
