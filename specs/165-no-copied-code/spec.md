# Spec: Remove every copied block of code jscpd finds

## Overview

jscpd 5.4.3 finds 15 copied blocks on `develop` (12 in tests, 3 in `app/` stylesheets). The gate's copied-code check fails only a copy a pull request adds, so these stay until removed. Each copy becomes one shared piece both places use.

## User scenarios

- A contributor changes how text is hidden for a screen reader, or how the raised panel looks, in one place, and every component that uses it follows.
- A test author reuses a named helper instead of copying setup from the test above.

## Functional requirements

- FR1: No block of code in the repo is a copy of another, by jscpd 5.4.3 at threshold 0.
- FR2: Each copy becomes one shared piece that both places use, never a catch-all file.
- FR3: No test is deleted or weakened; no jscpd ignore marker or `.jscpd.json` hides a copy; behavior does not change.

## Success criteria

- [x] No block of code in the repo is a copy of another: the command below finds none.
- [x] Each copy becomes one shared piece that both places use, never a catch-all file.
- [x] No test is deleted or weakened to remove a copy.
- [x] **Runnable:** `npx --yes jscpd@5.4.3 --silent --threshold 0 $(git ls-files '*.js' '*.mjs' '*.cjs' '*.jsx' '*.ts' '*.tsx' '*.css' '*.scss' '*.sh' '*.zsh' '*.py' ':!specs' ':!.specify' ':!**/fixtures/**' ':!**/__snapshots__/**' ':!public' ':!**/public/**' ':!*.d.ts' ':!*.min.*')` exits 0 (exits 1 today).
