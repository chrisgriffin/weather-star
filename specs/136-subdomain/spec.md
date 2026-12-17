# Spec: Serve the app at vaporweather9000.chrisgriffin.io

## Overview

The app now answers at https://vaporweather9000.chrisgriffin.io, a subdomain of Chris's site: a CNAME on chrisgriffin.io's DNSimple zone to vaporweather-9000.netlify.app, and the Netlify project's custom domain, with its own certificate. The page's own addresses move to it; the old address keeps serving the site.

## Functional requirements

1. The canonical link, Open Graph and Twitter cards, JSON-LD, sitemap, `robots.txt` and `llms.txt` name `https://vaporweather9000.chrisgriffin.io/`.
2. The README, `docs/releasing.md` and `netlify.toml`'s notes name the new address; deploy previews keep their `<branch>--vaporweather-9000.netlify.app` addresses.

## Success criteria

- [ ] **Runnable:** `npx vitest run test-utils/seo test-utils/netlify` passes.
- [ ] Every absolute site URL in `index.html`, `public/sitemap.xml`, `public/robots.txt` and `public/llms.txt` is `https://vaporweather9000.chrisgriffin.io/`.
- [ ] after-merge: once released to `main`, `curl -s https://vaporweather9000.chrisgriffin.io/ | grep canonical` shows the new address.
