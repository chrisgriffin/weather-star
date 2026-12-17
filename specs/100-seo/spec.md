# Spec: Search and AI-search metadata for the app's page

## Overview

The page gives search engines and AI search almost nothing: a title, a one-line description, and an empty `#root` until the script runs. Give it what both read: a canonical address, Open Graph and Twitter cards with a preview image, `WebApplication` structured data, a sitemap, an `llms.txt`, and a plain-HTML description of the app (its screens and data sources, with links) that a crawler sees without running the script and that the app replaces when it mounts.

## Functional requirements

- FR1: `index.html`'s head has a title led by the name, a description of 120 to 260 characters, one canonical link to `https://chrisgriffin.github.io/weather-star/`, `robots` allowing indexing and large previews, a theme color, Open Graph and Twitter tags, and one `WebApplication` JSON-LD block.
- FR2: `#root` holds a `<main>` with the name as its `h1`, the description, the five screens, the settings, and links to the three data sources and the repo. `createRoot(...).render` replaces it.
- FR3: `public/sitemap.xml`, `public/llms.txt` (per llmstxt.org) and `public/og-image.png` (1200×630, the title card) are served beside the page.
- FR4: No `robots.txt`: the site lives under `/weather-star/`, and crawlers read only the host's root one, which does not exist, so every crawler is allowed.

## Success criteria

- [ ] `index.html` carries a canonical URL, a fuller description, Open Graph and Twitter tags, a theme color and `WebApplication` JSON-LD whose name matches the visible heading.
- [ ] Without JavaScript, the page shows a heading, what the app does, its screens and its data sources with links.
- [ ] `public/` serves `sitemap.xml`, `llms.txt` and a 1200×630 preview image.
- [ ] **Runnable:** `npx vitest run test-utils/seo.test.ts` passes, and fails on `develop`.
- [ ] `npm run verify` and `npx --yes knip@6.46.1` exit 0.
