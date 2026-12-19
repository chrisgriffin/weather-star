# Plan: The copied-code check runs once per pull request, in the build job alone

## Technical context

`_reusable-node-ci.yml@develop` declares a boolean `jscpd` input, default `true` (chrisgriffin/workflows#170). A caller that passes an unknown input fails to start, so this waits on that merge, which has landed.

## Design

One `with:` line on the `storybook` job, `jscpd: false`, and a comment in the stub's header saying why. `build-check.yml` keeps the default, so `build / ci` still runs the check.

## Surfaces touched

- `.github/workflows/storybook-check.yml`. Job id, workflow name and the `storybook / ci` check name are unchanged.
