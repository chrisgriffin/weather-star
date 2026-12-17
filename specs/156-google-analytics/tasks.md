# Tasks: Google Analytics on the production site

## Code

- [x] [T001] `app/analytics.ts`: the `analytics` plugin, `gtagTags` and `withoutAnalytics`.
- [x] [T002] `app/analytics.test.ts`: built page with and without the ID, the ID check, the Storybook filter, `netlify.toml`'s production context.
- [x] [T003] `vite.config.ts`: `analytics(process.env.GA_MEASUREMENT_ID)`.

## Surfaces

- [x] [T004] `netlify.toml`: `GA_MEASUREMENT_ID` for the production context.
- [x] [T005] `.storybook/main.ts`: plugins mapped through `withoutAnalytics`.
- [x] [T006] `README.md`: production counts visits in Google Analytics.
- [x] [T007] `docs/architecture.md`: `app/analytics.ts` and its ID.
- [x] [T008] `docs/testing.md`: `app/analytics.test.ts`.
- [ ] [T009] (after merge) https://vaporweather9000.chrisgriffin.io/ serves `G-EFXVPP4L26`.
