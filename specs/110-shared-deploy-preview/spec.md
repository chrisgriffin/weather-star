# Spec: Deploy previews from the fleet's shared body, production from main

## Overview

weather-star's Netlify site now matches chrisgriffin.io's: production from `main`, and Netlify's own PR builds off. Its PR previews come from the fleet's shared body (workflows#160) through a thin `deploy-preview.yml` stub. The site serves its built commit as `X-Commit-Ref` so the body knows when a preview is current. The docs from #105 that say production comes from `develop` are corrected.

## Success criteria

- [ ] `.github/workflows/deploy-preview.yml` calls `_reusable-deploy-preview.yml@develop` with `site: vaporweather-9000` and passes `NETLIFY_PREVIEW_HOOK` and `RELEASE_PR_TOKEN`.
- [ ] Every Netlify build serves `X-Commit-Ref: <commit>`.
- [ ] The docs and `netlify.toml` say production is `main` and previews come from the shared body.
- [ ] **Runnable:** `npx vitest run test-utils/workflow-stubs.test.ts test-utils/netlify.test.ts` passes, and fails on `develop`.
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
