# Spec: Bottom bar: a marquee of ads, and typed-out weather lines on Current Conditions

## Overview

#52 put condition lines and crawling ads in turn on every screen, with each line appearing whole. On the broadcasts the bar was a marquee of local ads moving right to left, and on Current Conditions it showed more weather data instead, each line typed out quickly from left to right with no cursor. The bar does that now.

## User scenarios

1. Current Conditions: the bar types "Conditions at Atlanta, GA" out a letter at a time, holds it, then types "Clear", and so on.
2. Any other screen: the invented ads crawl right to left, one after another, looping without a break.
3. Reduced motion: a condition line appears whole; each ad pages still through the bar.
4. Before the conditions load, Current Conditions' bar runs the ads.

## Functional requirements

- FR1: `Ticker` takes `mode`, "conditions" or "ads"; a page sets `bar: "conditions"` for Current Conditions, every other page runs the ads.
- FR2: A condition line types one letter every `TYPE_MS` (30), holds `LINE_MS` (3000) once typed, then the next starts from empty. No cursor is drawn. The whole line is in a visually hidden span for a screen reader; the typed letters are `aria-hidden`.
- FR3: The marquee is every ad joined by a gap, crawling at one speed with `animation-iteration-count: infinite`.
- FR4: Reduced motion keeps #53's still paging for the ads and shows a line whole.

## Success criteria

- [ ] On Current Conditions the bar types each condition line out left to right, a letter at a time with no cursor, holds it, then types the next.
- [ ] On every other screen the ads crawl right to left without a break, looping.
- [ ] With reduced motion asked for, a condition line appears whole and the ads page still through the bar.
- [ ] Before the conditions load, Current Conditions' bar runs the ads.
- [ ] **Runnable:** `npx vitest run app/ticker.test.tsx app/app.test.tsx` exits 0.
