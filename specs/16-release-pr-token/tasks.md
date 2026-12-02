# Tasks: the Release PR failure on develop on 2026-12-01

- [ ] T001 Test `release-pr.yml`'s `uses:` and secrets in `test-utils/workflow-stubs.test.ts`; confirm it fails with the secret dropped.
- [ ] T002 Name the missing-`RELEASE_PR_TOKEN` failure in `docs/releasing.md`.
- [ ] T003 Update `CLAUDE.md`'s line on what the stub test holds.
- [ ] T004 (after merge) Five green Release PR runs on `develop` take the runnable line to `0`.
