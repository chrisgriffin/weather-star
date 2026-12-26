# Plan: Move the drift gate to design-delta 0.32.1

## Design

- `package.json`, `package-lock.json`: `npm install -D design-delta@^0.32.1`.
- `.claude/hooks/`, `.claude/skills/design-delta*/`, `AGENTS.md`: written by `design-delta dock`, never by hand.
- `.claude/settings.json`: a `PreToolUse` entry with `--before-edit` beside the `PostToolUse` one, same matcher and same `$CLAUDE_PROJECT_DIR` path, so the script is found from a subfolder.
- `.gitignore`: the baseline, beside design-delta's other machine-local output.
- `test-utils/dock-check.test.ts`: the empty-baseline test gives way to one that runs the commands `.claude/settings.json` wires, in a copy of the project with no baseline, as `contract-coverage.test.ts` copies it.

## Edge cases

- First edit bad, shell at the root: blocked, names the rule and the entity. Tested.
- First edit bad, shell in a subfolder: the same, and no baseline is written there. Tested.
- First edit clean: passes. Tested.
- The baseline or its temporary file in the working tree: git ignores both. Tested.

## Surfaces touched

- `CLAUDE.md` — the agent layer's line on the hook and its baseline
- `docs/testing.md` — what `dock-check.test.ts` checks
- `docs/architecture.md` — when the hook runs
- `docs/adr/ADR-003-engine-from-the-registry.md` — the range
