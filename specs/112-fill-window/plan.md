# Plan: The broadcast frame fills the window's shape

`stage.tsx` keeps its scale, the largest at which 640 by 480 fits, and divides the window by it for the screen's own size, never under 640 by 480. `screen-size.ts` carries that size: as `--screen-width` and `--screen-height` on the stage for the frame's and the title card's stylesheets (each falling back to 640 by 480, so Storybook and the component tests are unchanged), and as a React context for the code that measures in pixels: the radar map (`mapFor`, its tiles, basemap and canvases), the bar's crawl duration, and the Local Forecast's characters to a line.

The radar's city labels are still chosen for the 640 by 372 map; on a larger map they all still fit, since a wider or taller map holds the 4:3 one around the same center.

## Surfaces touched

- `README.md`, `docs/architecture.md` — the stage stretches the frame; the radar map and Local Forecast line follow the screen's size.
- `components/broadcast-frame/broadcast-frame.contract.json` — its comment no longer calls the frame fixed.
