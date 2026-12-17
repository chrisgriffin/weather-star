# Plan: the Release PR failure on develop on 2026-12-01

## Approach

The cause, a missing repository secret, was fixed in the repository's settings before this build. What code can do is keep the stub's half of it from regressing and name the symptom where a reader looks: a test holds `release-pr.yml` to its `@v1` body and the two secrets it passes, and `docs/releasing.md` says what a missing `RELEASE_PR_TOKEN` looks like.

## Surfaces touched

- `test-utils/workflow-stubs.test.ts` — adds `release-pr.yml` beside the two fleet stubs it already holds.
- `docs/releasing.md` — names the failure a missing `RELEASE_PR_TOKEN` causes.
- `CLAUDE.md` — its CI line says what the stub test holds.
- the reusable body in chrisgriffin/workflows — unchanged: it already names the fallback to `GITHUB_TOKEN` in its secrets header.
- cost — none.
