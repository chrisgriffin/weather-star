# Spec: Remove the radar's fixed zoom parameter, savePlace's null path and the unused panel-light token

## Overview

Four small pieces of code have no production use: the radar map helpers take a `zoom` that every production call fixes at `ZOOM`, `savePlace` accepts `null` that only its test passes, and the `color.broadcast.panel-light` token is referenced by nothing. Removing them leaves less to read and maintain.

## Requirements

- FR1: `toWorld`, `fromWorld`, `projector`, `tilesFor` and `radarTileUrl` use `ZOOM` directly and take no zoom parameter; callers stop passing it.
- FR2: `savePlace` takes a place, never `null`.
- FR3: The `color.broadcast.panel-light` token is removed.
- Constraint: `use-location.ts` keeps its `source` state; general-purpose tokens stay.

## Success criteria

1. The map helpers in `app/radar/map.ts` use `ZOOM` directly and take no zoom parameter; their callers in `app/radar/basemap.ts` and `app/screens/local-radar.tsx` no longer pass it.
2. `savePlace` has no `null` branch, and its test no longer asserts one.
3. The `color.broadcast.panel-light` token is gone.
4. **Runnable:** `grep -c "panel-light" tokens/json/semantics/color.json` prints 0 (it prints 1 today).
5. **Runnable:** `grep -c "zoom = ZOOM" app/radar/map.ts` prints 0 (non-zero today).
