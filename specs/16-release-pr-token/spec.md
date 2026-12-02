# Spec: the Release PR failure on develop on 2026-12-01

Issue: #16.

## Overview

The Release PR workflow failed on `develop` at 2026-12-01T00:50Z, and on every run before it since 2026-11-29: `gh pr create` was refused with "GitHub Actions is not permitted to create or approve pull requests". The run logs show why: the repository had no `RELEASE_PR_TOKEN` secret (`HAS_RELEASE_PR_TOKEN: false`), so the shared body fell back to the built-in `GITHUB_TOKEN`, which this repository does not allow to open pull requests. The secret was set later that day; the next run, at 18:09Z, reported `HAS_RELEASE_PR_TOKEN: true` and went green. The stub already passed the secret; nothing held it there, and nothing told a reader what this failure means.

## Success criteria

- [ ] The cause of the 2026-12-01 Release PR failure is named in the PR that closes this issue, and fixed if it is in weather-star's or the reusable workflow's control.
- [ ] weather-star's Release PR workflow runs green on `develop` on every run after the fix.
- [ ] **Runnable:** `gh run list --repo chrisgriffin/weather-star --workflow "Release PR" --branch develop --limit 5 --json conclusion --jq '[.[] | select(.conclusion == "failure")] | length'` prints `0` (the 2026-12-01 failure makes it at least 1 today).
