# Spec: Match the broadcasts: panel edge glow, edge-to-edge radar, solid radar blobs

## Overview

Three looks drift from the 1990s broadcasts the app recalls. The content panel has a drop shadow and a two-tone bevel; the broadcasts show a flat blue panel whose edges glow a lighter blue, fading inward. Local Radar sits inside that panel; the broadcasts run the map edge to edge under the header. The radar draws raw NEXRAD tiles, every reflectivity shade and speckle, so it reads as scattered dots; the broadcasts show solid blobs in a few colors.

## User scenarios

- A viewer watching any text screen sees the panel's edges glow lighter blue inward, with no shadow cast behind it.
- A viewer on Local Radar sees the map fill the frame from the left edge to the right, between the header and the bottom bar.
- A viewer on Local Radar sees rain as solid green, yellow and red areas, not a scatter of colored pixels.

## Functional requirements

1. The frame's panel loses its drop shadow and bevel border; an inset glow in a lighter blue fades inward from every edge. The bottom bar loses the line along its top, which stacked with the panel's edge into a double border.
2. `BroadcastFrame` takes `bleed`, which drops the panel's margin, padding, glow and background so the content fills the row edge to edge; Local Radar passes it.
3. The radar map is 640 by 336 pixels, the whole row down to the bar.
4. Each radar pixel is classed by hue as none, light, moderate or heavy; the faintest (blue) returns count as none.
5. Each level's area is smoothed (a box blur, kept where at least half the neighborhood is at that level or above), so lone pixels drop out and gaps fill, then painted in the level's token color.

## Success criteria

- [ ] The content panel has no drop shadow: its edges glow a lighter blue that fades inward.
- [ ] The bottom bar has no line along its top edge.
- [ ] Local Radar's map spans the frame edge to edge, with no panel around it.
- [ ] Radar returns draw as solid blobs in three colors (light, moderate, heavy), with the faintest returns and speckle left out.
- [ ] **Runnable:** `npx vitest run app/radar/smooth.test.ts test-utils/frame-look.test.ts components/broadcast-frame app/screens/local-radar.test.tsx` exits 0 (it exits 1 today: `app/radar/smooth.test.ts` does not exist).
