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

// jsdom cannot measure contrast, so each band is computed here from the
// tokens and the stylesheet's own color-mix steps (#59).
const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const readJson = (path: string) =>
  JSON.parse(readFileSync(join(root, path), "utf8")) as Record<string, unknown>
const primitives = readJson("tokens/json/primitives/color.json")
const semantics = readJson("tokens/json/semantics/color.json")

const lookup = (tree: Record<string, unknown>, path: string) =>
  path
    .split(".")
    .reduce<unknown>(
      (node, key) => (node as Record<string, unknown>)[key],
      tree,
    ) as { $value: unknown }

const rgb = (semantic: string): number[] => {
  const alias = lookup(semantics, semantic).$value as string
  const value = lookup(primitives, alias.slice(1, -1)).$value as {
    components: number[]
  }
  return value.components
}

const luminance = (color: number[]) => {
  const [r, g, b] = color.map(c =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  )
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

test("the day name and text hold 4.5:1 on every band (#59)", () => {
  const top = rgb("color.broadcast.day-top")
  const bottom = rgb("color.broadcast.day-bottom")
  const mixes = [
    0,
    ...[...gradient.matchAll(/day-bottom\) (\d+)%/g)].map(m => Number(m[1])),
    100,
  ]
  expect(mixes).toHaveLength(stops.length)
  const bands = mixes.map(pct =>
    top.map((c, i) => c * (1 - pct / 100) + bottom[i] * (pct / 100)),
  )
  for (const ink of ["color.broadcast.title", "color.broadcast.text"]) {
    for (const band of bands) {
      expect(contrast(rgb(ink), band)).toBeGreaterThanOrEqual(4.5)
    }
  }
})
