# Spec: Build the tokens before dev, build and Storybook, so a fresh checkout runs

## Overview

`tokens/css/tokens.css` is generated and gitignored, and the app and the Storybook import it. Only `npm run verify` builds it, so on a fresh checkout `npm run dev` serves only errors and `npm run build` fails. Each script that serves or builds the app or the Storybook builds the tokens first, through an npm `pre` hook.

## User scenarios

1. A person clones the repo, runs `npm install` and `npm run dev`: the app loads.
2. `npm run build` on a fresh checkout writes `dist/`.

## Functional requirements

- FR1: `predev`, `prebuild`, `prestorybook` and `prebuild-storybook` are each `npm run build:tokens`.
- FR2: `deploy-pages.yml` runs `npm run build` alone; its hook builds the tokens.

## Success criteria

- [ ] `npm run dev`, `npm run build`, `npm run storybook` and `npm run build-storybook` each build `tokens/css/tokens.css` first, through a `pre` script.
- [ ] On a checkout with no `tokens/css/`, `npm run build` succeeds.
- [ ] `deploy-pages.yml` no longer builds the tokens by hand before `npm run build`.
- [ ] **Runnable:** `npx vitest run test-utils/package-scripts.test.ts` exits 0.
