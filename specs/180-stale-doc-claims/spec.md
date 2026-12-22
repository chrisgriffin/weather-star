# Spec: stale doc claims in architecture.md and ADR-003

Issue: https://github.com/chrisgriffin/weather-star/issues/180

## Problem

`docs/architecture.md` says `specs/` "holds the spec, plan and tasks behind each change", but #174 and #175 retired the finished folders: a spec folder now lives only while its change is in flight. ADR-003 cites this repo's #15 ("chore: release v0.1.0") as evidence for the engine install problem; the evidence is the design-system template's issue, chrisgriffin/agentic-ds#15, from which the ADR was copied.

## Success criteria (Done means, verbatim)

1. `docs/architecture.md` says `specs/` holds work in flight and finished folders are retired, with git history keeping them.
2. ADR-003 links the issue that actually shows the install problem, or drops the link.
3. **Runnable:** `grep -c "behind each change" docs/architecture.md` prints 0 (it prints 1 today).

## Out of scope

Any other doc wording; the lockfile sync that `npm ci` reports on develop.
