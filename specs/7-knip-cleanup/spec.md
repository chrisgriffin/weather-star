# Spec: Clear Knip's findings and turn on the knip input

**Issue**: [#7](https://github.com/chrisgriffin/weather-star/issues/7)

## Overview

The shared Node CI has an opt-in `knip` input (chrisgriffin/workflows) that runs Knip pinned to 6.46.1. Knip 6.46.1 reports 2 unused files, 1 unused export and 3 unused exported types here. All of them are real entry points Knip cannot see: the Claude edit hook that `.claude/settings.json` runs, and each component's `index.ts` barrel, which the component directory shape requires. They are declared in `knip.json`; nothing is deleted because nothing is orphaned.

## Functional requirements

- FR-001: `knip.json` is the only config added and declares the hook and the component barrels as entry points.
- FR-002: `build-check.yml` passes `knip: true` to the shared Node CI.

## Success criteria

- [x] Everything Knip reports that is truly unused is deleted.
- [x] Each real entry point Knip cannot see is declared in this repo's `knip.json`, the only config file this adds.
- [x] The repo's call of the shared Node CI passes `knip: true`.
- [x] **Runnable:** `npx --yes knip@6.46.1` exits `0` (it exits `1` on `develop`).
- [x] The repo's own verify gate is green.

## Out of scope

- Changing any component, contract or script.
