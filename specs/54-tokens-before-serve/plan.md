# Plan: Build the tokens before dev, build and Storybook, so a fresh checkout runs

## Design

- `package.json`: four `pre` hooks running `npm run build:tokens`. `verify` keeps its own first `build:tokens`, since Stylelint and the drift check read the built CSS before `build` runs.
- `deploy-pages.yml`: `npm run build` alone.
- `test-utils/package-scripts.test.ts`: the four hooks exist and run the token build.

## Surfaces touched

- `.github/workflows/deploy-pages.yml` — the hand-run token build goes; the deploy's steps are otherwise unchanged and its job name stays.
- `docs/testing.md` and `docs/architecture.md` — the hooks and the new test.
- No required check name, secret, trigger or cron changes.
