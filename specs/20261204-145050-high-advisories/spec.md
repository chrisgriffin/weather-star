# Spec: weather-star installs with no high or critical npm advisory

## Overview

`npm audit` on this repo's lockfile reports **1 critical and 4 high** advisories,
plus 10 moderate. The repo is public and its first release is in flight
([PR #15](https://github.com/chrisgriffin/weather-star/pull/15), `chore: release
v0.1.0`), so the lockfile that ships with v0.1.0 is the one being audited now.

Measured on `develop` this run:

| Severity     | Package                   | Advisory                                                                                                                                                                                       |
| ------------ | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **critical** | `cross-spawn` 7.0.0–7.1.0 | command injection on Windows spawning batch files; argument injection via backslashes before a double quote; command injection on Windows when the command is not a plain program name or path |
| **high**     | `ws`                      | memory exhaustion DoS via unbounded automatic pong responses                                                                                                                                   |
| **high**     | `zod`                     | memory exhaustion while validating oversized constrained collections                                                                                                                           |
| **high**     | `zod-validation-error`    | via `zod`                                                                                                                                                                                      |
| **high**     | `@figma/code-connect`     | via `glob`, `minimatch`                                                                                                                                                                        |

`npm audit` reports a fix is available for `cross-spawn`.

The sibling template this repo is built from took the same contract in
[agentic-ds#133](https://github.com/chrisgriffin/agentic-ds/issues/133), which
shipped on 2026-12-04.

## User scenarios

1. **Someone clones the repo and installs it.** Today `npm install` prints a
   critical and four high advisories. After this change it prints none at those
   levels.
2. **v0.1.0 ships.** The release carries the lockfile as it stands. After this
   change the first public release does not ship a known critical advisory.
3. **Dependabot reports on the public repo.** Five alerts are open on
   2026-12-04. After this change the high and critical ones close.

## Functional requirements

1. `npm audit` on this repo's lockfile reports no advisory at `high` or
   `critical`.
2. A direct dependency with a fixed release is bumped to it. A transitive one with
   no fixed parent release is pinned with an `overrides` entry in `package.json`,
   each entry carrying a comment naming the advisory it answers.
3. Moderate and low advisories are **not** in scope and are not suppressed to
   reach requirement 1.
4. No advisory is answered by an ignore list, an `audit-level` change in a script,
   or an `npm audit` flag that hides it.
5. The verify gate still passes, and the app still builds.

## Out of scope

- The 10 moderate advisories. They are a separate decision; this ticket does not
  silence them and does not fix them.
- Any dependency upgrade not required by requirement 1.
- `tokens/`, `components/` and the app's own code: this is a dependency change.

## Success criteria

- [ ] **Runnable:** `npm audit --package-lock-only --audit-level=high` exits 0. It **exits 1 on `develop`** today, printing the `cross-spawn` critical first. `--package-lock-only` is deliberate: it audits the committed lockfile, which is the artifact this ticket changes, and needs no install, so a fresh checkout cannot produce a false red.
- [ ] `npm audit --package-lock-only --json` reports `metadata.vulnerabilities.high` and `.critical` both `0` (they are `4` and `1` on `develop`).
- [ ] Every `overrides` entry added carries a comment naming the advisory it answers.
- [ ] `npm run verify` passes, the app's build included.
- [ ] Outside this spec folder, the diff touches only `package.json` and `package-lock.json`.

The last criterion was measured as the whole diff touching only those two files, which no spec PR can meet: every one carries its own spec folder. It now measures the dependency change alone.
