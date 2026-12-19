# Spec: The copied-code check runs once per pull request, in the build job alone

## Overview

`storybook-check.yml` calls the shared Node CI body beside `build-check.yml`, and that body's copied-code check (chrisgriffin/workflows#170) is on by default. On a pull request the check runs in both jobs, so one copy is reported twice. The `storybook` job turns it off, so it runs in `build` alone.

## User scenarios

- A contributor who adds a copied block sees it reported once, by `build / ci`, not again by `storybook / ci`.

## Functional requirements

- FR1: The `storybook` job passes `jscpd: false` to `_reusable-node-ci.yml`.
- FR2: No job, workflow or check name changes.

## Success criteria

- [x] On a pull request, the copied-code check runs in the `build` job and in no other.
- [x] No job or check name changes.
- [x] **Runnable:** `grep -c 'jscpd: false' .github/workflows/storybook-check.yml` prints 1 (prints 0 and exits 1 today).
