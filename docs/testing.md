# Testing

What the tests check in VaporWeather 9000, and how to add one.

## Running them

```bash
npm run verify                        # everything CI runs
npx vitest                            # watch mode
npx vitest run components/badge       # one folder
node --test tokens/scripts/*.test.mjs # the token build alone
```

## What `npm run verify` runs

CI runs this as `build / ci`, and a PR merges only when it passes.

| Step             | Fails when                                                                  |
| ---------------- | --------------------------------------------------------------------------- |
| `build:tokens`   | The token build breaks                                                      |
| `typecheck`      | TypeScript finds a type error                                               |
| `prettier:check` | A file isn't formatted                                                      |
| `lint`           | ESLint finds a problem                                                      |
| `lint:styles`    | A stylesheet uses a color, size, font or timing that isn't a `--ws-*` token |
| `drift:verify`   | A component disagrees with its contract, or has no contract                 |
| `test`           | A token test (`node --test`) or a Vitest test fails                         |
| `build`          | The app doesn't build                                                       |

`storybook / ci` builds Storybook separately. Run `npm run build-storybook` before pushing a change to a component, a story or `.storybook/`.

## What's covered

Vitest runs in jsdom, with `fetch` stubbed, so no test touches the network.

### The app

| Tests                                                                   | Check                                                                                                        |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `app/app.test.tsx`                                                      | The whole app, from the title card through each screen, the place picker, settings and errors                |
| `app/recorded.test.tsx`                                                 | The full cycle against real recorded responses from four cities                                              |
| `app/screens/*.test.tsx`                                                | Each screen's content and states                                                                             |
| `app/cycle.test.ts`, `app/intro.test.ts`                                | Screen timing, arrow keys and the title card's hold                                                          |
| `app/ticker.test.tsx`, `app/ads.test.ts`                                | The bottom bar's typing and marquee, and the ads' fake 555-01xx numbers                                      |
| `app/settings-panel.test.tsx`, `app/settings.test.ts`                   | The Settings dialog, its choices and how they're saved                                                       |
| `app/music.test.tsx`, `app/fullscreen.test.tsx`                         | The music's play, pause and track order, that it downloads nothing until it plays, and the Fullscreen button |
| `app/stage.test.tsx`, `app/crt-signal.test.tsx`, `app/hum-bar.test.tsx` | The stage's fit to the window and the CRT effect                                                             |
| `app/footer.test.tsx`, `app/clock.test.tsx`                             | The footer credit and the clock                                                                              |
| `app/dev-controls.test.tsx`                                             | The dev-only bar that pauses and steps the cycle                                                             |
| `app/screen-guard.test.tsx`                                             | A crashing screen shows an error instead of a blank page                                                     |
| `app/wrap.test.ts`                                                      | Line breaking for forecast text                                                                              |
| `app/analytics.test.ts`                                                 | Google Analytics only in production builds                                                                   |

### Data and radar

| Tests                   | Check                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------- |
| `app/weather/*.test.ts` | The weather service client, forecasts, alerts, units, location order and the reload hook    |
| `app/radar/*.test.ts`   | The map projection, radar smoothing, the land and lakes, and city labels that never overlap |

### Looks

jsdom draws nothing, so these read the stylesheets and the built tokens directly.

| Tests                                                  | Check                                                         |
| ------------------------------------------------------ | ------------------------------------------------------------- |
| `test-utils/frame-look.test.ts`                        | The broadcast frame's edges, glow, header and title room      |
| `test-utils/screen-look.test.ts`                       | Each screen's rows, padding, lines, edges and fades           |
| `test-utils/banded-days.test.ts`                       | The Extended Forecast's banded gradient and its text contrast |
| `test-utils/favicon.test.ts`, `test-utils/seo.test.ts` | The favicons and the page's search and social tags            |

### The design system

| Tests                                  | Check                                                                         |
| -------------------------------------- | ----------------------------------------------------------------------------- |
| `tokens/scripts/*.test.mjs`            | Only semantic `--ws-*` tokens ship, in both themes, with primitives inlined   |
| `components/<name>/<name>.test.tsx`    | Each component renders as its contract says, with axe on every variant        |
| `test-utils/a11y-coverage.test.ts`     | Every component has a test, and every component test runs axe                 |
| `test-utils/contract-coverage.test.ts` | A component with no contract fails `drift:verify`                             |
| `test-utils/dock-check.test.ts`        | `design-delta dock`'s files are current, and its hook blocks a bad first edit |

### Repo checks

Other tests in `test-utils/` check the repo's own setup.

- The CI workflow stubs and the Netlify config
- `CODEOWNERS` and the package scripts
- The shared Prettier config
- The app's name across the docs
- Short paragraphs and no em dashes in the README and docs
- Patched versions of `glob` and `minimatch` in the lockfile

## Accessibility

- Every component test calls `expectNoViolations` from `test-utils/axe.ts`, which runs axe over the rendered DOM and fails on any violation. Fix the component, never the rule.
- jsdom can't measure color contrast, so the Storybook accessibility panel is the only contrast check.
- Axe never presses a key, so `button.test.tsx` checks the keyboard itself, covering Tab, Enter, Space and a disabled button.

## Adding a test

- **A component's test** goes in `components/<name>/<name>.test.tsx` and calls `expectNoViolations` on each variant. `npm run scaffold` writes the first call.
- **An app test** goes beside its file in `app/`. Call `expectNoViolations` there too. Nothing enforces it outside `components/`.
- **A token test** goes in `tokens/scripts/` as a `.test.mjs` file on `node:test`.
- **A change in behavior** starts with a test that fails without it.
