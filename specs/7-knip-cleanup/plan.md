# Plan

1. Run Knip, and `git grep` each finding's path and name: the hook is wired in `.claude/settings.json`; `components/button/index.ts` and the card and badge type exports are the barrel every component directory carries (`CLAUDE.md`, `scripts/scaffold-component.mjs`).
2. Declare both as `entry` in `knip.json`. Delete nothing.
3. Add `knip: true` to the `build-check.yml` call of `_reusable-node-ci.yml@v1`.
4. Run Knip and `npm run verify`.
