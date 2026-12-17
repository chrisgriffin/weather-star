# Spec: Run the bottom bar like the broadcasts: condition lines and crawling local ads

## Overview

On the broadcasts, the bar along the bottom ran on its own clock under every screen: it stepped through the current conditions one line at a time, then a local ad crawled across it from right to left, then the conditions came back and the next ad followed. The app's bar does the same. The ads are invented.

## User scenarios

1. A viewer watches any screen: the bar reads "Conditions at Atlanta, GA", then the sky, the temperature and wind chill, and so on, each for about four seconds.
2. After the last condition line, an ad crawls in from the right and out at the left, at one steady speed whatever its length.
3. A viewer who asked their system for reduced motion sees the ad hold still instead, a bar's width at a time, so the business and its number are read in full; turning the setting on or off changes the bar at once.
4. The screen above changes: the bar keeps its place.
5. The viewer leaves the mouse alone: the "Change location" button fades out so the crawl is not covered; a mouse move or a key brings it back.

## Functional requirements

- FR1: `conditionLines(c)` turns the current conditions into the broadcasts' lines: "Conditions at <place>", the sky, "Temp: 54°F Wind Chill: 51°F", "Humidity: 46% Dewpoint: 34°F", "Barometric Pressure: 30.10 F" (R, F or S for the trend), "Wind: WNW 9 MPH Gusts to 20" ("Wind: Calm" at 0), "Visib: 10 mi. Ceiling: 8,000 ft.". A line with no reading is skipped. The month's precipitation the broadcasts showed has no keyless source and is left out.
- FR2: `Ticker` holds each line `LINE_MS` (4000), then crawls one ad for `crawlMs(ad)` (one speed for every ad), then starts the lines again with the next ad. With no lines it runs the ads one after another.
- FR3: `ADS` holds invented ads only; every phone number is 555-0100 to 555-0199.
- FR4: With `prefers-reduced-motion: reduce`, an ad shows still, cut by `stillPages(ad)` into pages of at most `STILL_CHARS` (40) characters that break at a space or after a run of dots, each held `STILL_PAGE_MS` (4000). The bar follows a change to the setting while it runs.
- FR5: The crawl's easing is the `easing.crawl` token (linear); its duration is set inline from the ad's length.
- FR6: The picker's opener fades out after `IDLE_MS` (3000) without a pointer move or key, and shows while it has focus.

## Success criteria

- [ ] The bar shows the current conditions one line at a time, about four seconds each: "Conditions at <place>", the sky, temperature with wind chill or heat index, humidity and dewpoint, barometric pressure with its trend, wind with gusts, and visibility with ceiling; a line with no reading is skipped.
- [ ] After the conditions, one ad crawls across the bar from right to left, then the conditions come back, and the next ad follows them.
- [ ] Every ad is invented: no real business, and phone numbers in the fictional 555-0100 to 555-0199 range.
- [ ] With reduced motion asked for, an ad shows still instead of crawling, a bar's width at a time, so none of it is cut off.
- [ ] The bar keeps its place in the sequence when the screen above it changes.
- [ ] **Runnable:** `npx vitest run app/ticker.test.tsx app/ads.test.ts` exits 0.
