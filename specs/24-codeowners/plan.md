# Plan: Own every path by default and list only what the merge lane may merge in CODEOWNERS

## Approach

- `.github/CODEOWNERS`: a first rule `* @chrisgriffin`, then the five unowned exceptions `*.md`, `/docs/`, `/specs/`, `package.json`, `package-lock.json`. No path is handed back: no Markdown here ships to users outside `docs/`, `specs/` and root docs. The last matching pattern wins. `git ls-files '*.md'` was read to find Markdown that ships.
- `test-utils/codeowners.test.ts`: fails unless the first rule is `* @chrisgriffin`, the unowned rules are exactly those five, and every other rule is `@chrisgriffin`'s, comes after them and names a path that exists (globs are not checked for a path; an unanchored name matches a tracked file or directory at any depth, a pattern with a slash is checked from the root).
- Docs: `docs/testing.md` describes the test.
- Build minimal: no dependency; Node's own `fs`.

## Surfaces touched

- `.github/CODEOWNERS`, `test-utils/codeowners.test.ts`, `docs/testing.md`.
- No fleet-surface row applies: no workflow trigger or cron, no published surface, no directory added or renamed, no secret.
- migration — none in this repo. The operator's merge lane reads this file at a pull request's base; until its change lands, every path still waits for the owner under the lane's old rules.
