# Architecture

How VaporWeather 9000 fits together.

## Overview

```
index.html
└─ app/main.tsx
   └─ app/app.tsx        title card, then the screen cycle
      ├─ app/weather/    data from api.weather.gov
      ├─ app/radar/      the Local Radar map
      └─ components/     the design system's components

tokens/json  ── npm run build:tokens ──  tokens/css/tokens.css
```

- **The app** in `app/` is a React single-page app built with Vite. It has no server. The browser calls each weather service directly, and none of them needs a key.
- **The design system** in `tokens/`, `components/` and `.storybook/` is what the screens are drawn with. Each component has a contract, and CI fails when a component and its contract disagree.

## The app

### The page

- `index.html` carries the search and social tags and the structured data. Its `#root` holds a plain-HTML description of the app for crawlers, hidden on screen and replaced when the app mounts.
- `public/` holds the favicons, `robots.txt`, `sitemap.xml`, `llms.txt` and the social preview image.

### The screen cycle

| File                    | Does                                                                      |
| ----------------------- | ------------------------------------------------------------------------- |
| `app.tsx`               | Shows the title card while data loads, then cycles the screens            |
| `intro.ts`              | Holds the title card at least 5 seconds, and again for a new place        |
| `cycle.ts`              | Moves to the next screen every 10 seconds or on an arrow key              |
| `screen-guard.tsx`      | Shows "Weather unavailable" when a screen crashes                         |
| `stage.tsx`             | Scales the 640×480 screen to the window and keeps a strip for the footer  |
| `screen-size.ts`        | Tells the screens their size once the stage stretches them                |
| `screens/`              | One file per screen, plus the title card and the loading and error states |
| `ticker.tsx`, `ads.ts`  | The bottom bar, with the conditions typed out or a marquee of fake ads    |
| `clock.tsx`, `logo.tsx` | The header's clock and logo                                               |
| `wrap.ts`               | Breaks forecast text to the screen's line length                          |

### The CRT effect

`stage.tsx` lays a CRT television over the screen. It has a power-on animation, glowing text from an SVG filter (`crt-signal.tsx`), a phosphor mask, scanlines, grain, darkened edges and a rolling hum bar (`hum-bar.ts`). Settings turns it off, and reduced motion holds it still.

### Controls

- `settings-panel.tsx` is the gear in the corner. Its dialog holds units, the clock format, the CRT toggle, the location search and the music credit. `settings.ts` saves the choices in `localStorage`.
- `music.ts` loops ten lo-fi tracks, and `music-button.tsx` plays and pauses them. Browsers hold sound until the page gets a click or a key, so the music starts on the first one. It downloads nothing until it plays.
- `fullscreen.tsx` is the Fullscreen button, left out in browsers that can't go fullscreen.
- `footer.tsx` is the "Made by Chris Griffin" credit in the bottom-left corner.
- `dev-controls.tsx` adds a bar to pause and step through screens, in `npm run dev` only.
- `icons.tsx` draws the app's icons.

### Weather data

All in `app/weather/`.

| File              | Does                                                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `location.ts`     | Reads `?lat=&lon=`, saves the chosen place and searches cities and ZIPs                                                         |
| `use-location.ts` | Picks the place from the address, the saved place or the browser, else Atlanta                                                  |
| `nws.ts`          | Gets the latest observation from the nearest station that reports a temperature. Each forecast point is fetched once and shared |
| `metar.ts`        | Fills in readings the service leaves out, from the station's raw METAR report                                                   |
| `forecast.ts`     | Gets the forecast, active alerts and the travel cities' forecasts                                                               |
| `use-load.ts`     | Loads data for the place, refreshes it and retries failures                                                                     |
| `units.ts`        | Converts the service's metric values to US units                                                                                |
| `display.ts`      | Rounds each value once, in the viewer's units                                                                                   |
| `fixtures.ts`     | Canned responses for tests                                                                                                      |
| `recorded/`       | Real responses from four cities for tests, re-recorded with `npm run record:nws`                                                |

### Local Radar

All in `app/radar/`.

- `map.ts` places the map on Iowa State's NEXRAD tiles and lists the frames from the last 50 minutes.
- `smooth.ts` sorts radar pixels into light, moderate and heavy and fills them in as solid areas, the way the broadcasts drew radar.
- `basemap.ts` draws US states from `us-atlas`, and neighboring countries and lakes from `sane-topojson`. Both load only when the radar screen does.
- `cities.ts` picks which cities to label without overlaps. The list is `us-cities.json`, built from `scripts/radar-city-names.txt` with `npm run build:radar-cities`.

### Analytics

`analytics.ts` is a Vite plugin that adds Google Analytics to the page when it gets an ID. Netlify sets `GA_MEASUREMENT_ID` in `netlify.toml` for production builds only, so previews and local builds have no tracking. Storybook leaves the plugin out.

## The design system

### Tokens

- `tokens/json/primitives/` holds raw values for color, spacing, type, radii and motion.
- `tokens/json/semantics/` names those values by role, like `color.bg.canvas` or `inset.md`. Components use only these.
- `npm run build:tokens` builds them with [Terrazzo](https://terrazzo.app) into `tokens/css/tokens.css`, one `--ws-*` property per semantic token. Primitives are inlined and never ship ([ADR-001](adr/ADR-001-semantic-tokens-ship.md)).

### Components

Each component is one folder in `components/` with seven files, covering the component, its CSS Module, stories, tests, Figma Code Connect, contract and `index.ts`.

| Component         | What it is                                                                        |
| ----------------- | --------------------------------------------------------------------------------- |
| `badge`           | The simplest component, and the one to copy                                       |
| `button`          | Variants, sizes and an icon slot, with the `ghost` variant behind the app's icons |
| `card`            | `Card` and `Card.Header`, an example of composition                               |
| `broadcast-frame` | The frame every screen shares, with header, logo, title, clock, panel and bar     |
| `condition-icon`  | Sky icons for clear, cloudy, rain, snow, storms and fog, by day or night          |

A contract (`<name>.contract.json`) lists a component's props, its element structure and the tokens it uses. When the code disagrees with it, the code changes ([ADR-002](adr/ADR-002-contract-is-the-source.md)). `npm run drift:verify` runs [design-delta](https://github.com/chrisgriffin/design-delta) to check every component against its contract.

Stylelint fails any color, size or font in a stylesheet that isn't a `--ws-*` token.

### Storybook

`.storybook/` serves the component stories and two pages. **Tokens** shows every token in both themes, and **Design Drift** shows design-delta's latest report. The accessibility panel reports issues without failing anything. Each component's axe test is what fails CI.

## Deploys and CI

- **Netlify** builds the app into `dist/` and Storybook into `dist/storybook/`, as `netlify.toml` sets out. A push to `main` publishes the live site, and `deploy-preview.yml` builds a preview for each PR.
- **CI** workflows in `.github/workflows/` each call a shared workflow in [chrisgriffin/workflows](https://github.com/chrisgriffin/workflows). `build / ci` runs `npm run verify`, and `storybook / ci` builds Storybook.
- **Releases** ship when the rolling `release/next` PR merges into `main`. [releasing.md](releasing.md) has the steps.

## Tooling

- **design-delta** installs from npm on a caret range, so moving to a new minor version is a deliberate upgrade, with `npx design-delta dock` run after it ([ADR-003](adr/ADR-003-engine-from-the-registry.md)).
- **Prettier, ESLint and TypeScript** settings come from the shared `@chrisgriffin/config`.
- **Coding agents** read `CLAUDE.md` first, or the design-delta section `dock` writes in `AGENTS.md`. `.claude/settings.json` runs design-delta around every edit: before a checkout's first one it records what already fails the gate in `.design-delta/hook-baseline.json`, and after each one it blocks on anything new. Git ignores that file, and `npm run verify` never reads it. `npm run scaffold -- <name>` creates a component folder with a draft contract.

## Other folders

- `docs/` holds these docs, and `docs/adr/` the decision records.
- `specs/` holds the spec, plan and tasks for work in flight. A finished folder is retired, and git history keeps it.
- `test-utils/` holds shared test helpers and repo-wide checks.
- `scripts/` holds the component scaffolder and the radar city builder.
- `types/` holds TypeScript declarations for CSS Module imports.
