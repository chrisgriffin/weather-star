# Spec: CLAUDE.md's Verify gate names the Knip run CI does after npm run verify

## Overview

The `build / ci` stub (`.github/workflows/build-check.yml`) passes `knip: true`, so the gate runs Knip after `npm run verify`. CLAUDE.md § Verify gate names only `npm run verify`, so an agent that follows it goes green locally and red on the gate's Knip step. Name the Knip run beside verify, as the other shared repos' CLAUDE.md files do.

## User scenarios

- An agent reading CLAUDE.md before opening a PR runs `npm run verify` and then `npx --yes knip@6.46.1`, the same two steps the gate runs.

## Functional requirements

- FR1: CLAUDE.md § Verify gate says to run `npx --yes knip@6.46.1` after `npm run verify`, both before opening a PR.

## Success criteria

- [x] CLAUDE.md § Verify gate says to run `npx --yes knip@6.46.1` after `npm run verify`, both before opening a PR.
- [x] **Runnable:** `grep -c "knip" CLAUDE.md` prints `1` or more (today `0`).
