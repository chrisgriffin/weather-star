# Spec: Host the app on Netlify

## Overview

The app was meant to be published on GitHub Pages, which never deployed. Netlify hosts it instead, set up like the fleet's other Netlify sites: project `vaporweather-9000`, production built from `develop` at `https://vaporweather-9000.netlify.app/`, and a Deploy Preview for each PR. Put the build in the repo, point every absolute site URL at the new address, serve a `robots.txt` now that the site owns its root, and retire the Pages workflow so the site has one home.

## Functional requirements

- FR1: `netlify.toml` builds the app and the Storybook under `storybook/` into `dist`, on Node 22, and caches `assets/` for a year.
- FR2: The canonical link, preview cards, JSON-LD, sitemap and `llms.txt` use `https://vaporweather-9000.netlify.app/`.
- FR3: `public/robots.txt` allows every crawler and names the sitemap.
- FR4: `deploy-pages.yml` is removed; the docs name Netlify as the host and `develop` as what it publishes.
- FR5: `.netlify/` is ignored.

## Success criteria

- [ ] `netlify.toml` builds the app and the Storybook under `storybook/` into `dist`, on Node 22, and caches `assets/` for a year.
- [ ] Every absolute site URL in `index.html`, `public/sitemap.xml` and `public/llms.txt` is `https://vaporweather-9000.netlify.app/`.
- [ ] `public/robots.txt` allows crawling and names the sitemap.
- [ ] `deploy-pages.yml` is gone, and the docs name Netlify as the host.
- [ ] **Runnable:** `npx vitest run test-utils/seo.test.ts test-utils/netlify.test.ts` passes, and fails on `develop`.
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
