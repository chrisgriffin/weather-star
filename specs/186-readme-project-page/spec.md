# Spec: the README links to the project's page

Issue: https://github.com/chrisgriffin/weather-star/issues/186

## Problem

The README links to the live app and the Storybook, but not to the project's page on chrisgriffin.io, which has screenshots and a short write-up.

## Success criteria (Done means, verbatim)

1. The README's link list, near the top, links to https://chrisgriffin.io/projects/vaporweather-9000 in one line that says what is there.
2. The line holds no count, version or feature list, so it stays true as the app changes.
3. **Runnable:** `grep -c "https://chrisgriffin.io/projects/vaporweather-9000" README.md` prints 1 and exits 0 (it prints 0 and exits 1 today).

## Out of scope

`package.json`, the app and the repo's settings.
