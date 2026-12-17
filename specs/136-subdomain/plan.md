# Plan: Serve the app at vaporweather9000.chrisgriffin.io

## Technical context

Netlify hosts the app (project vaporweather-9000); chrisgriffin.io's DNS is on DNSimple. The site's absolute address is written into `index.html` and `public/`, and `test-utils/seo.test.ts` and `test-utils/netlify.test.ts` hold them to one `SITE`.

## Design

- Outside the repo, done before this PR: the CNAME `vaporweather9000` → `vaporweather-9000.netlify.app` on DNSimple, and the Netlify project's custom domain set to `vaporweather9000.chrisgriffin.io`, whose certificate Netlify issued.
- In the repo: one swap of the production address, leaving the project name and the preview addresses.

## Surfaces touched

- `index.html`, `public/sitemap.xml`, `public/robots.txt`, `public/llms.txt` — the new address.
- `test-utils/seo.test.ts`, `test-utils/netlify.test.ts` — `SITE` is the new address.
- `README.md`, `docs/releasing.md`, `netlify.toml` — the new address, and how it reaches Netlify.
- DNSimple and Netlify settings — done outside the repo; recorded in the PR body.
