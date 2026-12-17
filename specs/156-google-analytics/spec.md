# Spec: Google Analytics on the production site

## Overview

VaporWeather 9000 counts its visits in Google Analytics, in the same GA4 property as chrisgriffin.io (`G-EFXVPP4L26`), so its traffic sits beside the main site's and splits out by hostname. Only the production build carries the tag: deploy previews, `npm run dev`, local builds and the Storybook load nothing from Google Analytics.

## User scenarios

- A visitor opens https://vaporweather9000.chrisgriffin.io/: the page loads gtag.js and reports a page view to `G-EFXVPP4L26`.
- A reviewer opens a PR's deploy preview: no Google Analytics request, so previews never count as visits.

## Functional requirements

- **FR-1** The production build's `index.html` loads `https://www.googletagmanager.com/gtag/js?id=G-EFXVPP4L26` asynchronously and runs `gtag("config", "G-EFXVPP4L26")` in its head.
- **FR-2** The ID is set once, in `netlify.toml`'s `[context.production.environment]`; any build without it carries no tag.
- **FR-3** Only a GA4 measurement ID (`G-` and capitals or digits) is written into the page.
- **FR-4** The Storybook, built by the same Netlify command, carries no tag.

## Success criteria

- [ ] **Runnable:** `npx vitest run app/analytics` passes.
- [ ] A production build's `index.html` loads `https://www.googletagmanager.com/gtag/js?id=G-EFXVPP4L26` and configures `G-EFXVPP4L26` in its head; a build without the production context carries neither (`app/analytics.test.ts`).
- [ ] The PR's deploy preview serves no `G-EFXVPP4L26`.
- [ ] after-merge: once released, https://vaporweather9000.chrisgriffin.io/ serves `G-EFXVPP4L26`.
