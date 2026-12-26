# Claude Instructions — VaporWeather 9000

A browser weather app (repo `weather-star`) in the style of 1990s local cable forecasts, built on its own design system, which a coding agent can work in without drifting from its tokens and contracts. The app is `app/`; the design system is everything else.
How it works, for a person: [`docs/architecture.md`](docs/architecture.md).

The fleet rules (spec, branch, commit, PR, and how a CI stub on [chrisgriffin/workflows](https://github.com/chrisgriffin/workflows) couples to check names and rulesets) are the fleet's shared `build.md` and `issue-filing.md`, laid as `.agents/` where the build loop runs; this file never restates them.

## Verify gate

`npm run verify`, the chain CI runs as `build / ci`, typecheck and the app's build included, then `npx --yes knip@6.46.1`; run both before opening a PR.
`storybook / ci` is the only check that builds this checkout's Storybook; Netlify (`netlify.toml`) publishes both, production from `main` and a per-PR preview via `deploy-preview.yml`: the app at `/`, the Storybook at `storybook/`.

CI here is the build, Storybook, deploy preview, release and `@claude` mention (`claude-mention.yml`) stubs; the loop App's webhook starts the Evaluator gate, and there is no branch ruleset. `test-utils/workflow-stubs.test.ts` holds the mention stub and the Release PR stub to their callee, secrets and target.

## Integration branch

`develop`. `main` is the release branch: each push to `develop` refreshes the
rolling `release/next` PR, and merging it cuts the release; never hand-bump
`version`. How: [`docs/releasing.md`](docs/releasing.md).

## Repo rules

```bash
npm run dev               # the app, served by Vite
npm run build             # the app → dist/
npm run build:tokens      # tokens/json → tokens/css/tokens.css (semantic --ws-* only)
npm run record:nws        # record the weather service's real responses for the tests (calls the live API)
npm run drift:verify      # design-delta: every contract against its code and styles
npm run scaffold -- name  # a new component directory plus a draft contract
npm run storybook         # the stories, the Tokens page, the Design Drift page
npm run typecheck         # tsc --noEmit: app, components, .storybook, types, vitest.*setup.ts
```

Accessibility: every component test calls `expectNoViolations` (`test-utils/axe.ts`, axe-core in jsdom), so a violation fails the gate; fix the component, never the rule. The Storybook a11y addon only shows a panel and fails nothing; it is the only contrast check, since jsdom cannot measure contrast.

## Architecture — the couplings no check catches

| If you touch                                              | Then                                                                                                                   |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `PREFIX` in `tokens/scripts/source.mjs`                   | `conventions.cssVarPrefix` in `design-delta.json`, and every `--ws-*` reference in `components/**` and `.storybook/**` |
| a font family in `tokens/json/primitives/typography.json` | the font links in `.storybook/preview-head.html` and `index.html`                                                      |
| a semantic token's `$extensions.mode`                     | `modeSelectors` in `terrazzo.config.mjs`, and the theme test in `tokens/scripts/tokens.test.mjs`                       |
| a prop or an element in `<name>.tsx`                      | `<name>.contract.json` (props, anatomy) and `<name>.figma.tsx`; `npm run drift:verify` reports the first two           |
| `components/badge/*`                                      | the templates in `scripts/scaffold-component.mjs`, which copy its shape                                                |

## Non-negotiable invariants

1. **Token-first styling.** Every color, space, font, radius and motion value in a stylesheet is a `--ws-*` custom property from `tokens/css/tokens.css`. Stylelint refuses a literal where a token belongs; do not widen its ignore list, add a token.
2. **The contract is the source of truth.** `name.contract.json` declares a component's props, anatomy and token bindings; the code and the stylesheet conform to it, never the other way around. A component with no contract fails the gate ([`docs/testing.md`](docs/testing.md)). An axis the contract marks `code: none` is design-only and never becomes a prop.
3. **Semantic tokens only ship.** Primitives alias into semantics and are inlined at build; code never references a primitive, and a new value starts as a primitive aliased by a semantic token.
4. **Generated files are not edited.** `tokens/css/`, `storybook-static/`, `.design-delta/reports/` and what `design-delta dock` writes are overwritten by their generators.

## Component directory shape

`components/<name>/` holds, and only holds: `<name>.tsx`, `<name>.module.css`, `<name>.stories.tsx`, `<name>.test.tsx`, `<name>.figma.tsx`, `<name>.contract.json` and `index.ts`. A composed part (`card-header`) adds its own `.tsx`, `.module.css` and `.contract.json` to the parent's directory. `components/badge` is the one to copy; `npm run scaffold -- <name>` copies it.

Code Connect: `<name>.figma.tsx` carries a placeholder file key until there is a Figma file; then every component maps its real node, and `design-delta.json` gets the `design` block its `_doc` describes.

## Agent layer

- `.claude/settings.json` wires `design-delta-verify.mjs` before every edit (`--before-edit`) and after it. The first run records what already fails the gate in `.design-delta/hook-baseline.json`, which git ignores; only new drift blocks an edit. A failing hook feeds its text back; fix the cause, never the hook or its baseline.
- `.claude/skills/design-delta*` are stubs for the installed engine's own skills; read those, then `design-delta.json`'s `_`-prefixed keys.
- `npx design-delta mcp` serves contracts and tokens over MCP, read-only.
