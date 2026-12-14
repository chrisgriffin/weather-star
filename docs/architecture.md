# Architecture

How this repo works, written for a person rather than a parser. It describes
the repo as it is on `develop` today, and a change that adds, removes or
renames a directory, or changes what a part does, updates this file in the
same PR.

## What it is

VaporSTAR 101010 (the repo `weather-star`) is a browser weather app in the style of 1990s local cable forecasts, built on its own design system. The app opens on a "Local Forecast" title card while the first conditions load, then cycles five screens from live National Weather Service data (Current Conditions, Local Forecast, Extended Forecast, Local Radar and Travel Forecast) in the broadcast frame they share. The design system under it is a token source, a handful of example components with contracts, a Storybook, and the hooks and rulebook that let an agent build the next component and get told, before it finishes, when its code, its stylesheet and its contract disagree.

The design system is shaped the way it is because a design system maintained by agents fails in one particular way: the code quietly stops matching the design. Its answer is the one the [design-delta](https://github.com/chrisgriffin/design-delta) engine takes: a per-component **contract** is the fixed point, and every check compares one side against it.

## How it works

### The app

`index.html` at the repo root is the page Vite serves and builds, and `app/` is the app it loads: `main.tsx` mounts React and imports the built token CSS and `global.css` (the page's own background, color and font), and `app.tsx` shows `screens/title-card.tsx` (original artwork after the broadcasts' opening card: an SVG sky, ridge and arcs, the logo, and the title in `font-family.display`, Goudy Bookletter 1911) while the current conditions load, held at least three seconds by `intro.ts` and put up again while a new place loads, then builds the cycle's pages and shows one at a time, starting on Current Conditions (inside `screen-guard.tsx`, which shows the title card with "Weather unavailable" if a screen throws while rendering, rather than a blank page, and tries the screens again when the data reloads or the place changes): `cycle.ts` moves on every ten seconds and on the arrow keys, and can be paused (under `npm run dev` only, `dev-controls.tsx` puts a bar in the window's bottom-left corner, outside the stage, to step back and forth, pause and resume, and name the page and its place in the cycle; a build leaves it out), `stage.tsx` centers a 640 by 480 screen in the window and scales it to fit, `BroadcastFrame` from `components/` draws the frame, the app puts placeholder text in its logo box, `clock.tsx` fills its clock slot, `ticker.tsx` fills its bar (on Current Conditions, the condition lines typed out left to right a letter at a time, no cursor; on every other screen, and before the conditions load, `ads.ts`'s invented ads as a looping right-to-left marquee; under reduced motion a line appears whole and each ad pages still a bar's width at a time), and each of `screens/` (`current-conditions`, `local-forecast`, `extended-forecast`, `local-radar`, `travel-forecast`, with `status` for loading and errors) fills its panel, drawing the sky with `ConditionIcon`. Each is laid out to the broadcasts' own measure: `local-forecast` sets 32 characters to a line and seven lines to a page, breaking a period's words with `wrap.ts` so a long forecast runs onto further pages; `extended-forecast` and `travel-forecast` bleed, with no panel, the first as three columns on the sky, each edged like the broadcasts' in a light line between a dark outer and a dark navy inner one (words too long for two lines of ten set smaller), the second on blue fading from dark at both ends to lighter in the middle. `app/radar/` is the Local Radar's map: `map.ts` projects places onto the Web Mercator grid of Iowa State's keyless NEXRAD tiles (zoom 7, 640 by 372: everything under the radar's own header, down to the bottom of the screen, drawn edge to edge with `bleed` in the frame's `radar` tone, which has a lavender header and no bar, the screen's `RadarLegend` set where the clock would be) and names the tiles and the six frames of the last fifty minutes; `smooth.ts` classes each radar pixel light, moderate or heavy by hue, leaving out the faint blue returns, and smooths each level's area so speckle drops out and gaps fill, as the broadcasts drew solid areas; the screen draws each frame's tiles on a canvas and paints the result in the `radar-*` token colors; `basemap.ts` draws the states near the view from `us-atlas` (Census 1:10m boundaries, loaded on demand) as land and border paths; `cities.ts` labels the largest cities on the map from `us-cities.json`, spaced so labels never overlap, each with its latest observation, leaving off any with no temperature. `us-cities.json` is built from `scripts/radar-city-names.txt` by `npm run build:radar-cities` (`scripts/build-radar-cities.mjs`), which looks each name up in Open-Meteo's geocoder; run it by hand when the list changes. `settings-panel.tsx` is the Settings control in the window's corner, which fades out after three idle seconds so it does not cover the bar, and comes back on a pointer move, a key or focus; it opens a dialog with Units (imperial or metric), Clock (12- or 24-hour) and the location search, and `settings.ts` keeps the two choices in `localStorage`. The loaders return US units; with metric, `weather/display.ts` converts each value as a screen or the bar sets it (°C, km/h, hPa, km, m), and the forecast is asked for in the service's SI units so the Local Forecast's own words read in metric. `app/weather/` is the data: `location.ts` reads the address's `lat`/`lon`, keeps the chosen place in `localStorage`, and searches US places by city or ZIP through Open-Meteo's keyless geocoder; `use-location.ts` picks the place (the address, then the saved place, then the default, replaced by the browser's position whenever it answers); `nws.ts` follows api.weather.gov from the point to the latest observation of its nearest station that answers with a temperature (of the five nearest; if none has one, the nearest that answers), filling what the service's decoded fields left out (the temperature, dewpoint and cloud layers) from the raw METAR the observation carries with `metar.ts`, reads the sky from that observation's icon code (else the weather its METAR names, else its cloud layers; and when the station reports no sky at all, from the nearest that does) and the pressure trend from the reading three hours earlier, `forecast.ts` loads the point's forecast periods and active alerts and the fixed travel cities' forecasts, `units.ts` turns the service's SI values into US units, and `use-load.ts` loads any of them for the place and reloads on an interval. The browser calls the service directly; it needs no key and there is no backend. `fixtures.ts` holds canned responses in the service's shapes, so no test touches the network; `recorded/` holds the service's real responses, unchanged, for Atlanta, Los Angeles, Palm Springs and Honolulu, written through the app's own loaders by `npm run record:nws` (`recorded/record.test.ts`, which the gate skips) and replayed by `recorded/replay.ts`, so a test sees every field the service sends. Record them again by hand when a station's quirk needs catching. `npm run dev` serves it and `npm run build` writes it to `dist/`, with a relative base (`base: "./"` in `vite.config.ts`) so the built page finds its files at any address. `app/` is not under `components/`, so the engine asks it for no contract; Stylelint holds its stylesheets to the tokens all the same, and each file's test sits beside it.

### Tokens

`tokens/json/` is the source, in the DTCG format, in two tiers: `primitives/` (the raw palette, scale and families) and `semantics/` (the names a component may use, each an alias of a primitive, the colors with a value per theme). `tokens/scripts/source.mjs` merges the tiers into one document and holds `PREFIX`, the one constant every custom property starts with.

`npm run build:tokens` runs `tokens/scripts/build-css.mjs`: Terrazzo parses the document with `terrazzo.config.mjs`, its CSS plugin writes `tokens/css/tokens.css` with the dark theme under `[data-theme="dark"]`, and a post-pass, `inlinePrimitives` in `tokens/scripts/inline-primitives.mjs`, inlines every primitive with its final value (following a primitive that aliases another, and failing the build on a reference cycle, a primitive declared twice, or a primitive left in its output) and drops its declaration, so only the semantic `--ws-*` properties ship; `tokens/scripts/inline-primitives.test.mjs` tests it on its own. `tokens/scripts/build-manifest.mjs` computes the same tokens as literal values, per theme, for the Storybook Tokens page, and `build-manifest.d.mts` beside it types that export for `.storybook/main.ts` and the page. `tokens/scripts/tokens.test.mjs` holds all of that.

### Components

`components/<name>/` is one component: `<name>.tsx` (a React function component over a CSS Module), `<name>.module.css` (every value a `--ws-*` property), `<name>.stories.tsx`, `<name>.test.tsx`, `<name>.figma.tsx` (Code Connect, a placeholder file key until one is set), `<name>.contract.json` and `index.ts`. A composed part (`card-header`) adds its own `.tsx`, `.module.css` and `.contract.json` to the parent's directory. `badge` is the minimal one; `button` shows enum props with defaults, a slot and a design-only axis; `card` shows composition; `broadcast-frame` is the app's frame and `condition-icon` its sky icons, their colors and font the `color.broadcast.*` and `font-family.broadcast` (VT323, a bitmap face, since the screens it recalls were never anti-aliased) tokens; their gradients, the panel's inset glow and SVG fills are things a contract's style binding cannot express, so they live in the stylesheet only.

The contract declares the props, the element structure and the tokens the stylesheet binds. `design-delta.json` tells the engine where everything is, and `npm run drift:verify` fails when a component or a stylesheet disagrees with its contract. Stylelint (`.stylelintrc.json`) refuses a literal where a token belongs, reading the token names from the built CSS.

### Storybook

`.storybook/` runs Storybook on Vite with docs, an accessibility panel (`@storybook/addon-a11y`, which shows findings and fails nothing; the gate's accessibility check is each component's axe test) and a theme toggle that sets `data-theme` on the root. `main.ts` inlines the token manifest and `design-delta audit --json` at start, so the two system pages under `.storybook/pages/` (Tokens, Design Drift) render what the build and the gate already compute. `npm run build-storybook` writes `storybook-static/`. On every push to `main`, `deploy-pages.yml` builds the app into `dist/` and the Storybook into `dist/storybook/` and publishes that folder to GitHub Pages: the app at the site root, the Storybook under `storybook/`.

### The agent layer

`.claude/settings.json` wires `hooks/design-delta-verify.mjs` after every edit, which `design-delta dock` generates and which runs the gate; it is the only hook wired here. `.claude/skills/` holds the dock's two skills: `design-delta/SKILL.md` is a stub pointing at the installed engine's own skill, and `design-delta-verify/SKILL.md` carries its own instructions: run `npx design-delta verify --json`, fix what it finds, and re-run until it passes. `scripts/scaffold-component.mjs` (`npm run scaffold -- <name>`) writes a new component directory in the shape of `badge` plus the contract the engine drafts from its props. `CLAUDE.md` is the rulebook an agent reads first.

### Everything else in the repo

- `docs/` — this file and the rest of the written record; `docs/adr/` holds the decision records.
- `specs/` — the Spec Kit spec, plan and tasks behind each build.
- `test-utils/` — helpers the component tests import: `axe.ts` holds `expectNoViolations`, the accessibility assertion every component's test calls, and `a11y-coverage.test.ts` fails the gate on a component test that never calls it, and on a component folder with no test file; `contract-coverage.test.ts` fails it unless a component with no contract fails `drift:verify`.
- `dist/` — the built app, not tracked.
- `types/` — ambient declarations TypeScript cannot infer: `css-modules.d.ts` types a `*.module.css` import and a plain stylesheet's side-effect import, both of which Vite resolves at build time. It is the one declaration of either.
- `.github/workflows/` — CI, the Storybook check, the Pages deploy, and the release and review-loop triggers.
- `.design-delta/` — the engine's output, not tracked today: its reports and state are ignored, and a gathered snapshot of the design side will be committed under `snapshots/` once `design-delta.json` names a design file (`design.files` is empty, so none exists yet).

## How it connects

- **design-delta** is the engine, a dev dependency from the public npm registry on a caret range (`^0.27.0`: patch releases within the minor), so installing it needs no git access and `npm ci` gets exactly the engine the lockfile records. A copy's owner moves to a new minor deliberately, with `npm install design-delta@^<version>` and a green `npm run verify` read against the previous `drift:verify` report ([ADR-003](./adr/ADR-003-engine-from-the-registry.md)). It reads `design-delta.json` and the contracts; nothing in this repo reimplements a check.
- **Terrazzo** builds the tokens; **Vite**, **Vitest**, **Testing Library** and **Storybook** build and test the components; **Code Connect** maps each component to its Figma node once a file key is set.
- **The shared configs** `@chrisgriffin/config` supply Prettier, ESLint and the TypeScript base.
- **CI.** Every workflow in `.github/workflows/` but the Pages deploy is a thin trigger stub calling one of the `_reusable-*.yml` workflows in the public [chrisgriffin/workflows](https://github.com/chrisgriffin/workflows) repo at its `develop` branch, passing this repo's own facts as inputs. The Pages deploy is GitHub's standard upload-then-deploy workflow.
- **Nothing depends on this repo as code.** It is a one-off app; its design system was made by a design system template's `create` command and is not published as a package.

## Running it

```bash
npm install
npm run dev               # the app, served by Vite
npm run build             # the app → dist/
npm run build:tokens      # tokens/json → tokens/css/tokens.css; dev, build and both Storybook scripts run it first
npm run storybook         # the stories and the two system pages
npm run drift:verify      # every contract against its code and styles
npm run scaffold -- name  # a new component directory plus a draft contract
npm run verify            # the gate CI runs as build / ci; Storybook builds in storybook / ci
```

The gate CI runs, and the one to run before pushing, is `npm run verify`: `build:tokens`, `typecheck`, `prettier:check`, `lint`, `lint:styles`, `drift:verify`, `test` and `build`, in that order. `storybook / ci` is the only check that builds this checkout's Storybook (`npm run build:tokens && npm run build-storybook`), and `deploy-pages.yml` builds it again, with the app, on a push to `main`.

## Where to look next

- [README.md](../README.md) — what the app is and how to run it.
- [testing.md](./testing.md) — what each test covers and where a new one belongs.
- [releasing.md](./releasing.md) — how a change becomes a tagged release.
- [adr/README.md](./adr/README.md) — the decision records.
- [CLAUDE.md](../CLAUDE.md) — the rules an agent working in this repo follows.
