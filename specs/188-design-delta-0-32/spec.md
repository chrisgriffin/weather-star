# Spec: Move the drift gate to design-delta 0.32.0

## Overview

The drift gate runs design-delta 0.27.0. Five minors have shipped since, and the caret range takes none of them by itself (ADR-003). This moves the repo to 0.32.0, regenerates what `dock` writes, and reads the new report against the old one.

## Requirements

- The engine resolves to 0.32.0 from the npm registry.
- Every file `dock` generates matches the installed version, and a test fails when a later bump forgets it.
- Every finding the new version adds is fixed at its cause, or listed as open with whether it blocks the gate.
- The config stays valid, with no exemption, lowered severity or skip flag added.

## Success criteria

- [ ] `package.json` and `package-lock.json` resolve design-delta 0.32.0 from the npm registry, and the files `design-delta dock` generates match that version.
- [ ] The pull request gives the gate result, health score, error, warning and review counts and drift check time before and after, and says why each one moved.
- [ ] No exemption is added, no severity is lowered and `verify` is not loosened; a finding left open is listed with whether it blocks the gate.
- [ ] Docs that state the engine's version, commands or generated files are true of 0.32.0.
- [ ] **Runnable:** `npx design-delta --version | grep -qx 0.32.0 && npx design-delta dock --check && npm run drift:verify` exits 0 (it exits 1 on develop).
