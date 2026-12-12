// @vitest-environment node

import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { expect, test } from "vitest"

const css = readFileSync(
  join(
    dirname(fileURLToPath(import.meta.url)),
    "../app/screens/extended-forecast.module.css",
  ),
  "utf8",
)

// jsdom draws no gradients, so the stylesheet itself is checked (#58).
const dayRule = css.match(/\.day \{([^}]*)\}/)?.[1] ?? ""
const gradient = dayRule.match(/linear-gradient\(([\s\S]*)\);/)?.[1] ?? ""
const stops = [...gradient.matchAll(/([\d.]+)% ([\d.]+)%/g)].map(m => [
  Number(m[1]),
  Number(m[2]),
])

test("each day column is a gradient in hard bands, not a smooth fade (#58)", () => {
  expect(stops.length).toBeGreaterThanOrEqual(6)
  // Every band has a start and an end, and starts where the last one ended:
  // no space between bands for the browser to blend across.
  expect(stops[0][0]).toBe(0)
  expect(stops.at(-1)![1]).toBe(100)
  stops.forEach(([start, end], i) => {
    expect(end).toBeGreaterThan(start)
    if (i) expect(start).toBe(stops[i - 1][1])
  })
})

test("the bands run from the light token to the deep one (#58)", () => {
  expect(gradient.trim()).toMatch(/^var\(--ws-color-broadcast-day-top\)/)
  expect(gradient.trim()).toMatch(
    /var\(--ws-color-broadcast-day-bottom\) [\d.]+% 100%$/,
  )
})
