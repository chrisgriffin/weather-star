# Plan: CLAUDE.md's Verify gate names the Knip run CI does after npm run verify

## Technical context

`.github/workflows/build-check.yml` calls `_reusable-node-ci.yml` with `run: npm run verify` and `knip: true`; the callee runs Knip after the chain. agentic-ds's CLAUDE.md pins the same `npx --yes knip@6.46.1`.

## Design

The Verify gate's first sentence gains "then `npx --yes knip@6.46.1`" and "run both before opening a PR"; the Storybook sentence moves to its own line to keep each line under the 400-character cap. Docs only: no test.

## Surfaces touched

- `CLAUDE.md` — § Verify gate. Stays within the stub's `claude_md_budget` of 6000 bytes.
