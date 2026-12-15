# Plan: Host the app on Netlify

## Design

- Netlify project `vaporweather-9000` (team `chrisgriffin`), linked to this repo through the Netlify GitHub App, production branch `develop`, Deploy Previews on; set up by API, not in the diff.
- `netlify.toml` holds the build so the repo, not the dashboard, owns it.
- URLs: one string swap, `https://chrisgriffin.github.io/weather-star/` → `https://vaporweather-9000.netlify.app/`, held by `test-utils/seo.test.ts`.
- `test-utils/netlify.test.ts` holds the build, the cache header, `robots.txt`, the ignore line and the workflow's removal.

## Surfaces touched

- `README.md` — where the app and Storybook are published.
- `docs/architecture.md` — the deploy and `robots.txt`.
- `docs/releasing.md` — the release no longer deploys; Netlify publishes `develop`.
- `CLAUDE.md` — the verify gate's note on the deploy and the CI list.
- `.github/workflows/storybook-check.yml` — its comment names the deploy.
