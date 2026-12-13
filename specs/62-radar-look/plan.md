# Plan: Match the broadcasts: panel edge glow, edge-to-edge radar, solid radar blobs

## Design

- Panel: `box-shadow: inset` in a new `color.broadcast.panel-glow` token (navy.500, the old light edge), no border, no outer shadow. `panel-shade` goes, unused.
- `bleed` on `BroadcastFrame` sets `data-bleed` on the panel; the stylesheet drops its margin, padding, background and glow. Contract and Code Connect gain the prop.
- `MAP` becomes 640 by 336 (480 less the 96px header and the bar's 48px; the bled panel reaches over the bar's 8px gap), so the projection, the city layout and the legend box follow.
- `app/radar/smooth.ts`: `radarLevel(r, g, b, a)` by hue (green light, yellow to orange moderate, red, magenta and white heavy, blue and cyan none); `smoothRadar(pixels, width, height, colors)` blurs each level's mask (box radius 2, two passes) and keeps it where coverage is at least one half, then paints the highest level kept.
- Screen: one `<canvas>` per frame. Tiles load as `Image`s with `crossOrigin` (Iowa State sends `Access-Control-Allow-Origin: *`), draw onto an offscreen canvas at their offsets, and the smoothed pixels go on the frame's canvas. Token colors are read from the canvas's computed style and resolved through a 1-pixel canvas, so any CSS color format works.

## Surfaces touched

- `components/broadcast-frame/broadcast-frame.contract.json`, `broadcast-frame.figma.tsx`, stories — the `bleed` prop.
- `tokens/json/semantics/color.json` — `panel-glow` added, `panel-shade` removed.
- `docs/architecture.md`, `docs/testing.md` — the radar's smoothing and its test.
- No fleet-surface row applies: no workflow, trigger or cron, no required check name, no secret, no new dependency.
