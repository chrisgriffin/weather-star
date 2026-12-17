# Plan: Deploy previews from the fleet's shared body, production from main

- `.github/workflows/deploy-preview.yml`: the thin stub.
- `netlify.toml`: the build writes `dist/_headers` with `X-Commit-Ref: $COMMIT_REF`.
- The site's settings and `NETLIFY_PREVIEW_HOOK` belong to ops's `netlify:sync`, not this diff.

## Surfaces touched

- `README.md`, `docs/architecture.md`, `docs/releasing.md`, `CLAUDE.md`, `.github/workflows/storybook-check.yml` — production from `main`, previews from the shared body.
- `test-utils/workflow-stubs.test.ts` — the new stub.
