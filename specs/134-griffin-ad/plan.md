# Plan: An ad for Chris Griffin

## Technical context

`app/ads.ts` is a list of strings the ticker crawls; `app/ads.test.ts` holds their numbers to the fiction range.

## Design

- `app/ads.ts`: one ad for Chris inserted after the sixth, so the ticker tests' `ADS[0]` and `ADS[5]` are unchanged.
- `app/ads.test.ts`: the maker's ad is found by its site; the number rules apply to every other ad.

## Surfaces touched

- `docs/architecture.md` — the ads include Chris's.
- `docs/testing.md` — the new ad test.
