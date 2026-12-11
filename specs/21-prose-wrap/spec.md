# Spec: Join each Markdown paragraph onto one line

Issue: #21

## Overview

The shared Prettier config sets `proseWrap: "never"` from `@chrisgriffin/config` v1.1.2, so a Markdown paragraph is one line and `prettier --check` refuses a hard break typed inside one. This repo moves to that release and reformats its Markdown, whitespace only. The files `design-delta dock` writes (`.claude/hooks/`, `.claude/skills/`) are generated, so Prettier ignores them rather than reformatting them.

## Success criteria

The issue's `Done means` (#21), verbatim:

- [x] `npm update @chrisgriffin/config` picks up the release whose `prettier.json` sets `"proseWrap": "never"`.
- [x] Every Markdown file is reformatted, the diff is whitespace only, and the repo's verify gate is green.
- [x] **Runnable:** `node -e 'import("prettier").then(async p=>process.exit((await p.resolveConfig("README.md")).proseWrap==="never"?0:1))'` exits 0 from the repo root.

## Out of scope

- The files the shared config keeps at `proseWrap: "preserve"` (`CLAUDE.md` and three `docs/` pages).
