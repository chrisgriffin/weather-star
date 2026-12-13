import { expect, test } from "vitest"

import { wrap } from "./wrap"

test("breaks words into lines no longer than the columns (#66)", () => {
  expect(wrap("Mostly cloudy, with a low around 41.", 16)).toEqual([
    "Mostly cloudy,",
    "with a low",
    "around 41.",
  ])
})

test("fills a line exactly to its last column (#66)", () => {
  expect(wrap("abcd efgh ij", 9)).toEqual(["abcd efgh", "ij"])
})

test("splits a word longer than a line, and returns nothing for no words (#66)", () => {
  expect(wrap("a thunderstorms", 6)).toEqual(["a", "thunde", "rstorm", "s"])
  expect(wrap("  ", 6)).toEqual([])
})
