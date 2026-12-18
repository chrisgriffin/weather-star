# Spec: Rewrite the README and docs for people

## Overview

The README and docs are hard to read. Each is a few huge paragraphs that pack every detail of the app into run-on sentences. Rewrite them for a person, in short sections with lists and tables, covering what the app is, how to use it and where to look next. The ops voice and AI-tells guides set the style.

## Functional requirements

- **FR-1** `README.md` covers what the app shows, how to use it, its data sources and credits, how to run it locally, how it's built, and links to the other docs.
- **FR-2** `docs/architecture.md`, `docs/testing.md` and `docs/releasing.md` keep the facts a reader needs, as sections, lists and tables, and drop the history and restated rules.
- **FR-3** A test keeps every paragraph and list item under 100 words, with no em dashes.

## Success criteria

- [ ] **Runnable:** `npx vitest run test-utils/docs-readable test-utils/app-name` passes.
- [ ] No paragraph or list item in `README.md` or `docs/*.md` runs past 100 words, and none has an em dash (`test-utils/docs-readable.test.ts`).
- [ ] The README covers what the app shows, how to use it, its data sources and credits, how to run it locally, and links to the other docs.
