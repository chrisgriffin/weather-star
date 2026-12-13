# Spec: Align every screen's layout with the broadcasts

## Overview

Every screen was laid beside frames of the broadcasts it recalls, scaled to our 640 by 480, and each was off: the frame's logo, title, clock, panel and bar sat in different places and sizes, the text was much smaller, the Extended and Travel forecasts sat inside a panel the broadcasts never drew, and the Local Radar wore the forecast header and bar. This lays each screen out to the frames' own measure.

## Measures, from the frames at 640 by 480

- Frame: band y 27 to 88; logo box 105 by 83 at x 45, y 22; clock ending x 570, low in the band; panel x 55 to 575, y 88 to 397, flush to the bar; bar text from x 72, just under its top line; marquee from the screen's edge.
- Text: 15px a character and 40px a line, which is VT323 at 36px; 32 characters and seven lines to a panel.
- Current Conditions: rows 42px apart from y 110; the wind line level with Pressure.
- Extended Forecast: three columns x 45 to 208, 232 to 395, 420 to 583, y 100 to 392, bordered, on the sky; the title's first line white.
- Travel Forecast: full-width banded blue; rows 72px apart; city from x 82, low ending x 492, high x 552; LOW and HIGH under the clock.
- Local Radar: lavender header y 22 to 108, white bold title, legend where the clock would be, no bar, map to y 480.

## Functional requirements

- FR-1: `BroadcastFrame` holds the frame's measure, and gains `tone="radar"` (lavender header, white title, no bar) and `lead` (the title's first line white).
- FR-2: The Local Forecast pages a period's words, 32 by 7, cutting nothing off.
- FR-3: Extended and Travel bleed, styled as above; Extended sets words that do not fit two lines of ten smaller.
- FR-4: The radar map is 640 by 372 and its legend sits in the header.

## Out of scope

- The radar's city labels keep their temperature and icon; the broadcasts' radar showed station codes only.
- The broadcasts' typefaces: VT323 stays, matched by size.

## Success criteria

- [x] The frame: the logo box overlaps the band's top and bottom edges, the title and clock sit inside the band's safe area, the panel runs flush down to the bar, and the bar's text sits near its top, at the broadcasts' text size.
- [x] Current Conditions: readings in rows at the broadcasts' pitch, the wind line level with the lower readings.
- [x] Local Forecast: 32 characters to a line, seven lines to a page; a longer forecast runs onto further pages instead of being cut off.
- [x] Extended Forecast: three bordered columns on the sky itself, no panel, with large Lo and Hi numbers.
- [x] Travel Forecast: full-width banded blue, no panel, large city names, the Low and High headings under the clock.
- [x] Local Radar: its own lavender header with a white title and the legend in place of the clock, no bar, the map running to the bottom of the screen.
- [x] **Runnable:** `npx vitest run test-utils/frame-look.test.ts components/broadcast-frame app` passes, and fails on develop.
