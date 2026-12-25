# Plan: Move the drift gate to design-delta 0.32.0

## Design

- `package.json`, `package-lock.json`: `npm install -D design-delta@^0.32.0`.
- `.claude/hooks/`, `.claude/skills/design-delta*/`, `AGENTS.md`: written by `design-delta dock`, never by hand.
- `test-utils/dock-check.test.ts`: beside `contract-coverage.test.ts`, which also asks the installed engine; it runs `design-delta dock --check`.
- `components/badge/badge.module.css`: drops the two backgrounds that repeat the base, so the stylesheet matches the contract.
- `.design-delta/hook-baseline.json`: committed as `[]`. Left out, the new hook records whatever it finds on its first run and lets it through, so a fresh worktree's first bad edit would pass where the 0.27.0 hook blocked it.

## Edge cases

- A later bump without `dock`: `dock --check` exits 1 and the test fails.
- The badge's success and danger tones keep the base background: same token, from `.badge`.
- The config names a Figma provider with no file: 0.32.0 fails `verify` on the missing snapshot, where 0.27.0 said nothing. The empty `design` block goes, and the config's `_doc` says how to add it back with the first file and its snapshot.
- A hand-edited or grown hook baseline: the test fails on anything but `[]`.

## Surfaces touched

- `CLAUDE.md` — the agent layer and the generated files list
- `docs/testing.md` — the new test
- `docs/architecture.md` — what a coding agent reads
- `docs/adr/ADR-003-engine-from-the-registry.md` — the range, and `dock` as part of a bump
