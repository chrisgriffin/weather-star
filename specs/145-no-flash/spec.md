# Spec: No flash of white text before the loading card

## Overview

Before the loading card, the page flashed its plain-HTML description (the copy in `#root` that crawlers read) as black text on white, until the script loaded the app's styles and replaced it. The page starts in the tube's black instead, and the description is never shown: it stays in the HTML for crawlers.

## Functional requirements

1. An inline style in `index.html`'s head paints the page `broadcast-shadow` black and hides `#root > main[data-crawler-copy]`, the crawler copy only, never the `<main>` the app's stage renders in its place.
2. The description stays in the HTML.

## Success criteria

- [ ] **Runnable:** `npx vitest run test-utils/seo` passes.
- [ ] Before the script runs, the page is the tube's black and shows no text; the description is still in the HTML for crawlers.
