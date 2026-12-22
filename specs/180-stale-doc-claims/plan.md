# Plan: stale doc claims

## Design

No file is added or moved. Two lines change in place: `docs/architecture.md` § Other folders, the `specs/` bullet; `docs/adr/ADR-003-engine-from-the-registry.md` § Context, the issue link, repointed to https://github.com/chrisgriffin/agentic-ds/issues/15 (searched: that issue is "Pin the design-delta engine so a clone of the template installs the same one", and agentic-ds's ADR-003 carries the identical sentence linking it).

## Edge cases

- Docs only, so no test (`.agents/build.md` § Finished work exempts docs alone). The runnable grep is the check.
- Other docs naming `specs/` as permanent: grep `docs/`, `README.md`, `CLAUDE.md` for "spec" and fix any stale line.
