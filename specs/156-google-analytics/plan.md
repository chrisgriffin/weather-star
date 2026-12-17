# Plan: Google Analytics on the production site

## Technical context

Vite 8 builds the app from `index.html`; Netlify runs `npm run build` then the Storybook build in one command, production from `main` through its build hook, previews through `deploy-preview.yml`'s branch build hook. Netlify applies `[context.production.environment]` to production builds only.

## Design

- `app/analytics.ts`: a Vite plugin, `analytics(id)`, whose `transformIndexHtml` returns Google's two gtag.js tags for the head when given an ID and nothing otherwise; `gtagTags(id)` refuses anything but a GA4 ID, since the ID is written into the page; `withoutAnalytics` turns the plugin off in a plugin list.
- `vite.config.ts`: `analytics(process.env.GA_MEASUREMENT_ID)`.
- `netlify.toml`: `[context.production.environment] GA_MEASUREMENT_ID = "G-EFXVPP4L26"`, the ID's one home.
- `.storybook/main.ts`: `viteFinal` maps its plugins through `withoutAnalytics`, since `@storybook/react-vite` reads `vite.config.ts` too.

## Surfaces touched

- `netlify.toml` — the production context's `GA_MEASUREMENT_ID`.
- `.storybook/main.ts` — the analytics plugin turned off.
- `README.md` — production counts visits in Google Analytics.
- `docs/architecture.md` — `app/analytics.ts` and where its ID comes from.
- `docs/testing.md` — `app/analytics.test.ts`.
