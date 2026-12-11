# Plan: Join each Markdown paragraph onto one line

## Approach

- `npm update @chrisgriffin/config`: the lockfile moves from 1.0.2 to 1.1.2.
- `npm run prettier:format`: reformats `README.md` and two older spec files. Checked with each file's spaces and newlines collapsed: the only other changes are a blockquote's `>` markers and table padding, as the issue allows.
- `.prettierignore`: `.claude/hooks/` and `.claude/skills/`, which `design-delta dock` writes; a generated file is not edited (CLAUDE.md invariant 4).
- `test-utils/prettier-config.test.ts`: fails unless `README.md` resolves to `proseWrap: "never"`; it fails on 1.0.2.
- Build minimal: no new dependency, no script.

## Surfaces touched

- `package-lock.json`, `.prettierignore`, `README.md`, two files under `specs/20261204-145050-high-advisories/`, `test-utils/prettier-config.test.ts`, `docs/testing.md` (the new test's entry).
- No fleet-surface row applies: no workflow trigger or cron, no published surface, no required check name, no secret.
