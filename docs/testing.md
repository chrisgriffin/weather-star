# Testing

The tests prove that the token build emits what the components may use and nothing else, that each component renders what its contract says, that the engine's gate agrees with both, and that the app renders and builds.

## The gate

- CI runs this repo's gate on every PR; the commands are the `run:` steps of
  its CI workflow in `.github/workflows/`.
- A PR merges only when that gate is green.
- Run the same commands locally before pushing. A failing test is fixed in
  the code, never by weakening the assertion.
- A behavior change starts with a test that fails without it.

## Running tests

`build-check.yml` runs `npm run verify`, which is these eight in order:

- `npm run build:tokens` — Terrazzo over `tokens/json`, then the primitive inlining; the later steps read its output.
- `npm run typecheck` — `tsc --noEmit` over the program `tsconfig.json` includes: `app`, `components`, `.storybook` (named by its `.storybook/**/*` glob, since `tsc` skips a dot-directory a bare name reaches), `types`, `vitest.setup.ts`, and from `tokens/scripts` only `build-manifest.d.mts`, its `.mjs` scripts being plain ESM outside the program; a type error fails it, naming the file and the line.
- `npm run prettier:check` — Prettier over everything `.prettierignore` does not exclude, in the shared `@chrisgriffin/config/prettier` style.
- `npm run lint` — ESLint from `eslint.config.mjs`, which spreads `@chrisgriffin/config/eslint` first.
- `npm run lint:styles` — Stylelint over every `.css` file: a color, fill or stroke, font family, size or weight, line height, border radius, margin or padding, gap, or transition or animation duration or timing value that is not a `--ws-*` property fails (other sizes, such as `width`, are not checked), and so does a property name the built CSS does not define.
- `npm run drift:verify` — `design-delta verify`: every contract validated, then compared with its component and stylesheet; an error-severity finding fails it, and a component no contract references is one (`coverage/uncontracted-component`, raised to `error` in `design-delta.json`).
- `npm test` — `node --test` over `tokens/scripts/*.test.mjs`, then `vitest run` over `app/**/*.test.{ts,tsx}`, `components/**/*.test.tsx` and `test-utils/**/*.test.ts` in jsdom (`test-utils/contract-coverage.test.ts` in Node, since it runs the engine).
- `npm run build` — `vite build` of the app into `dist/`; a module that does not resolve or bundle fails it.

`storybook-check.yml` is the Storybook gate, `storybook / ci`, and the only check that builds this checkout's Storybook: `npm run build:tokens && npm run build-storybook`, the Storybook build also running the engine's audit for the Design Drift page. Run it with `verify` before pushing a change to a component, a story or `.storybook/`.

Narrower runs while working: `npx vitest run components/badge` for one component, `npx vitest` to watch, `node --test tokens/scripts/*.test.mjs` for the tokens alone.

## What is tested

- `tokens/scripts/tokens.test.mjs` — the built CSS declares no `--ws-primitive-*` property, has no `var()` left and declares more than 40 `--ws-*` properties, both themes are present and differ, and every manifest value is a literal.
- `tokens/scripts/inline-primitives.test.mjs` — `inlinePrimitives` on its own, without running the build: a primitive reference becomes the primitive's value, primitive declarations are gone from the output, an undeclared primitive throws, a primitive aliasing another inlines to its final value, a reference cycle throws naming it (a self-reference and a cycle nothing references too), a reference with whitespace or a fallback is inlined, a semantic name containing `-primitive-` is left alone, a primitive declared in two blocks throws, and a primitive left in the output in any other form throws.

- `app/app.test.tsx` — with `fetch` stubbed by `app/weather/fixtures.ts`, the app opens on the title card, then renders the Current Conditions heading and loads the default place's observation into the panel (the tests pass `introMs={0}`, except the one that checks the card holds its time and the one that checks a new place puts it back up), steps with the arrow keys through Local Forecast (alert heading included), Extended Forecast and Travel Forecast, loads and keeps a place chosen in the picker, still shows its screens when the browser blocks site data, says "Conditions unavailable" when the service fails, and `expectNoViolations` finds no violation once it has loaded.
- `app/ticker.test.tsx` and `app/ads.test.ts` — the condition lines in the broadcasts' words with missing readings skipped, the order of lines, crawl and next ad on fake timers, ads alone with no conditions, the still ad under reduced motion, the place kept when the lines refresh, axe; and every ad's phone number in the fictional 555-01xx range.
- `app/intro.test.ts` — the title card holds its full time after a quick load, stays while loading runs long, comes back for a new load, and follows the load alone with a zero hold.
- `app/cycle.test.ts`, `app/location-picker.test.tsx` and `app/screens/*.test.tsx` — the cycle's timing, wrap and arrow keys, and the arrow keys a field, a dialog or a modifier claims, which never step it; the picker's search, matches, failures, "Use my location", Escape and focus, its opener fading when idle and coming back on a move or a key, with axe closed and open; and each screen's content, with axe on each, the title card's heading, logo and status line included.
- `app/weather/*.test.ts` — the unit conversions; the NWS client's requests, the US units it returns, a missing reading, an unknown sky against a clear one, the sky each icon code draws and the cloud-layer fallback when there is none, the pressure trend from the reading three hours earlier and its absence when that reading fails, no stations, an offline nearest station falling through to the next, and a failed status; the forecast's periods, alerts, extended days (today skipped after midnight too, each labelled with its weekday even on a holiday) and travel cities, with a failed alert request or city left out; the saved place, junk or blocked storage, and the place search; the location order (address, saved place, default, then a late browser answer that never overrides a chosen place, whether it was asked for at load or with "Use my location"); and the load hook's load, error, reload that keeps the last good data, and fresh start for a new place. None touches the network.
- `app/clock.test.tsx`, `app/stage.test.tsx`, `app/screens/current-conditions.test.tsx` — the clock's format and tick, the stage's fit to the window, and the panel's readings, its calm, gust, unlimited and missing cases, and its loading and error states, each with `expectNoViolations`.
- `components/<name>/<name>.test.tsx` — each component renders its content and the class its stylesheet keys off, with Testing Library; CSS Module class names are unscoped in tests so an assertion can name them.
- The same files' accessibility tests — `expectNoViolations` from `test-utils/axe.ts` runs axe-core over the rendered DOM and fails on any violation, naming the rule, how many elements broke it and the first one. It covers each component's default and every variant its contract gives code: `badge`'s four tones, `button`'s three sizes by two variants plus the `iconBefore` slot, `card`'s two paddings, each with a `Card.Header`, which is also `card-header`'s coverage, `broadcast-frame` with a logo, a two-line title, clock and ticker and with a one-line title alone, and `condition-icon`'s seven conditions by day and by night. `color-contrast` is switched off: jsdom has no layout and no computed colour, so axe cannot measure it, and rules that need layout report incomplete rather than failing. Contrast is checked only by the Storybook accessibility panel (`@storybook/addon-a11y`), which shows findings in the browser and fails nothing.
- `test-utils/a11y-coverage.test.ts` — the gate enforces the rule that every component test calls `expectNoViolations`: it reads each `components/**/*.test.tsx` and fails, naming the file, when one never calls it (comments do not count, and importing it is not calling it). It also fails, naming the folder, when a folder under `components/` holds a component source file but no `.test.tsx`; the check is per folder, so `card-header.tsx` is covered by `card.test.tsx`.
- `test-utils/contract-coverage.test.ts` — the gate enforces the rule that every component has a contract: it copies the config, `components/` and `tokens/` into a temp directory, adds a component no contract references, runs the installed `design-delta`, and fails unless `audit` reports `coverage/uncontracted-component` at `error` and `verify` exits non-zero naming it. Lowering that rule's severity in `design-delta.json` fails it.
- `test-utils/codeowners.test.ts` — `.github/CODEOWNERS` gives the owner every path and lists what the merge lane may merge without him (#24): it fails unless the first rule is `* @chrisgriffin`, the unowned rules are exactly `*.md`, `/docs/`, `/specs/`, `package.json` and `package-lock.json`, and every other rule is `@chrisgriffin`'s, comes after them and names a path that exists. It also fails unless the unanchored `CLAUDE.md @chrisgriffin` rule comes after them, so the owner keeps every `CLAUDE.md` (#26).
- `test-utils/prettier-config.test.ts` — Markdown resolves to the shared Prettier config's `proseWrap: "never"` (#21), so a paragraph is one line and `prettier --check` refuses a hard break typed inside one; a `@chrisgriffin/config` older than v1.1.0 fails it.
- Keyboard, which axe does not check: axe reads the markup and never presses a key, so `button.test.tsx` drives Button with `userEvent` the way a keyboard user would. Tab reaches an enabled Button, Enter and Space each fire its `onClick` exactly once, and a disabled Button is skipped by Tab and fires nothing on Enter or Space. Button is the only interactive component, so Badge, Card, BroadcastFrame and ConditionIcon have no keyboard tests.
- `design-delta verify` — not a test file but the gate's own check: the contract's props against the component's, its anatomy against the rendered tree, its token bindings against the stylesheet.

## Adding a test

- A component's test is `components/<name>/<name>.test.tsx`; `vite.config.ts` collects `app/**/*.test.{ts,tsx}`, `components/**/*.test.tsx` and `test-utils/**/*.test.ts` only.
- A screen's test is a `.test.tsx` beside it under `app/`, and calls `expectNoViolations` too; `test-utils/a11y-coverage.test.ts` reads `components/` only, so nothing fails an `app/` test that forgets.
- A component's test also calls `expectNoViolations` from `../../test-utils/axe` on each variant its contract gives code; `npm run scaffold` writes the first call for you, and `test-utils/a11y-coverage.test.ts` fails `npm test` on a test file without one, and on a component folder with no test file at all. A violation is fixed in the component, never by switching a rule off.
- A token test is a `.test.mjs` beside the scripts under `tokens/scripts/`, on `node:test`.
- `vitest.setup.ts` loads jest-dom's matchers and cleans the DOM after each test. It is in the TypeScript program, so `typecheck` sees those matchers on every test file.
