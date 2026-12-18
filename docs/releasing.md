# Releasing

How a change to VaporWeather 9000 ships. A release is a `vX.Y.Z` tag and a GitHub Release. Nothing is published to a package registry.

## The steps

1. A PR merges into `develop`.
2. `release-pr.yml` works out the next version from the commit messages and updates `package.json` and `CHANGELOG.md` in a rolling `release/next` PR into `main`.
3. A person merges `release/next`. That merge is the release.
4. `create-github-release.yml` tags the version and creates the GitHub Release from its changelog entry.
5. `sync-main-to-develop.yml` merges `main` back into `develop`. If that conflicts, it opens a `sync/main-to-develop-*` PR for a person to merge.

The same merge has Netlify rebuild the live site and Storybook.

Merging `release/next` is the only manual step.

## Version numbers

The commit types follow [Conventional Commits](https://www.conventionalcommits.org/).

| Commit                                  | Bump                              |
| --------------------------------------- | --------------------------------- |
| `feat`                                  | Minor                             |
| `fix`, `perf` and every other type      | Patch                             |
| `type!:` or a `BREAKING CHANGE:` footer | Major, or minor while below 1.0.0 |

## Hotfixes

Only Chris calls a change a hotfix. A hotfix branches off `main` as `hotfix/<name>`, and its PR into `main` bumps the patch version and adds the changelog entry itself. Merging it runs steps 4 and 5.

## If the release PR stops updating

`release-pr.yml` needs the `RELEASE_PR_TOKEN` repository secret, a personal access token. GitHub's built-in token can't open the PR in this repo, and checks never run on a PR it pushes. With the secret missing, the Release PR run fails at `gh pr create` with "GitHub Actions is not permitted to create or approve pull requests". Set the secret to fix it.
