# Spec: Move the drift gate to design-delta 0.32.1

## Overview

0.32.1 fixes the edit hook that `dock` writes: it can record its baseline before the first edit, and it runs from the project root whichever folder the shell is in. This moves the repo to it, wires both hook entries and drops the committed empty baseline that stood in for the first fix.

## Requirements

- The engine resolves to 0.32.1 from the npm registry, and every file `dock` generates matches it.
- The hook runs before an edit with `--before-edit`, and after it.
- The committed baseline goes only if a fresh checkout without one still blocks the first bad edit.
- The baseline is machine-local: ignored by git, never committed.

## Success criteria

- [ ] `package.json` and `package-lock.json` resolve design-delta 0.32.1 from the npm registry, and the files `design-delta dock` generates match it.
- [ ] In a fresh checkout with no baseline, the first bad edit is blocked and named, from the project root and from a subfolder, and a clean first edit passes; a test holds this, or the committed baseline stays and the pull request says why.
- [ ] A baseline the hook writes never shows in `git status`.
- [ ] The pull request gives the gate result, health score, and error, warning and review counts before and after. No exemption is added, no severity is lowered and no check is loosened.
- [ ] **Runnable:** `npx design-delta --version | grep -qx 0.32.1 && npx design-delta dock --check && npm run drift:verify` exits 0 (it exits 1 on develop).
