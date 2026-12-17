# Plan: Run the bottom bar like the broadcasts: condition lines and crawling local ads

## Design

- **Ads.** `app/ads.ts`: `ADS`, the invented ads.
- **Ticker.** `app/ticker.tsx`: `conditionLines`, `crawlMs` and `Ticker`, a timer over `{ pos, ad }`; a line is a plain span, an ad a window with an inline-block that starts one bar's width to the right (`padding-inline-start: 100%`) and translates to -100%. One timer drives both, so there is no reliance on `animationend`.
- **App.** `Rotation` passes `<Ticker lines={conditionLines(conditions)} />` to the frame's ticker slot for every page; the per-page ticker strings go. The ticker stays mounted as pages change.
- **Picker.** `useAwake(IDLE_MS)` in `location-picker.tsx` sets `data-idle` on the opener; the stylesheet fades it unless it has focus.
- **Tokens.** Primitive `curve.linear`, semantic `easing.crawl`.

## Surfaces touched

- `README.md` — the bar's lines and ads.
- `docs/architecture.md` — `ticker.tsx`, `ads.ts`, and the idle opener.
- `docs/testing.md` — the ticker, ads and idle-opener tests.
- No fleet-surface row applies: no workflow, trigger or cron, no required check name, no secret, no new network call.
