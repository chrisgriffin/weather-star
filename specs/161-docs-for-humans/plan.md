# Plan: Rewrite the README and docs for people

## Design

- Rewrite `README.md`, `docs/architecture.md`, `docs/testing.md` and `docs/releasing.md` from their current facts, checked against the code, using ops `shared/agents/voice.md` (READMEs and docs) and `ai-tells.md`.
- Add `test-utils/docs-readable.test.ts`, which splits each file into paragraphs and list items (code fences and tables left out) and fails on any over 100 words or any em dash.
- `docs/adr/` and `CLAUDE.md` stay as they are. The ADRs are already short records, and `CLAUDE.md` is for agents.

## Surfaces touched

- `README.md`, `docs/architecture.md`, `docs/testing.md`, `docs/releasing.md`: rewritten.
- `docs/testing.md`: lists the new guard.
