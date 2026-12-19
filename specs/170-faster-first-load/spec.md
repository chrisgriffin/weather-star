# Spec: The first load downloads music nobody asked for and repeats the same weather lookups

## Overview

A first visit downloads the first music track (about 1.9 MB) at load, even when the browser holds sound until a click, and asks the weather service for the same forecast point once for each part of the app that needs it. Both slow the load on a slow connection and add nothing.

## Requirements

- FR1: The music player fetches no audio until it plays. The first click still starts the music.
- FR2: A forecast point is fetched once per page load and shared by everything that asks for it. A point that failed is asked for again.

## Success criteria

- [ ] A cold load with autoplay held moves no music bytes until the first click, and the track plays after that click.
- [ ] Each forecast point is fetched once per page load, and a failed one is asked for again.
- [ ] **Runnable:** `npx vitest run app/music app/weather/nws` passes, and fails without the change.
