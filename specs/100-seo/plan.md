# Plan: Search and AI-search metadata for the app's page

## Design

All static: the head and the fallback content in `index.html`, and three files in `public/`, which Vite copies beside the built page. `test-utils/seo.test.ts` parses them. Stacked on #99, so the name is VaporWeather 9000.

## Surfaces touched

- `index.html` — the head and the fallback content.
- `public/` — new: `sitemap.xml`, `llms.txt`, `og-image.png`.
- `test-utils/app-name.test.ts` — the tab's title may add what the page is after the name.
- `docs/architecture.md`, `docs/testing.md` — the metadata, the fallback and the new test.
- after merge: once the site is live, submit the sitemap in Google Search Console and run a GEO audit on the live URL.
