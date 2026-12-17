// @vitest-environment jsdom

import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { expect, test } from "vitest"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const bytes = (path: string) => readFileSync(join(root, path))
const read = (path: string) => bytes(path).toString("utf8")

const page = new DOMParser().parseFromString(read("index.html"), "text/html")
const svg = new DOMParser().parseFromString(
  read("public/favicon.svg"),
  "image/svg+xml",
)
const tokens = read("tokens/css/tokens.css")
const token = (name: string) =>
  new RegExp(`--ws-${name}:\\s*([^;]+);`).exec(tokens)![1]!.trim()

/** A color written with commas (which SVG attributes take everywhere) as the
    tokens write it, with spaces. */
const same = (color: string) => color.replace(/,\s*/g, " ")

/** A PNG's width and height, from its IHDR chunk. */
const size = (png: Buffer) => [png.readUInt32BE(16), png.readUInt32BE(20)]
const PNG = "89504e470d0a1a0a"

test("the head links the SVG favicon, an ICO and a home-screen icon (#138)", () => {
  const link = (selector: string) =>
    page.querySelector(`link[${selector}]`)?.getAttribute("href")
  expect(link('rel="icon"][type="image/svg+xml"')).toBe("/favicon.svg")
  expect(link('rel="icon"][sizes="32x32"')).toBe("/favicon.ico")
  expect(link('rel="apple-touch-icon"')).toBe("/apple-touch-icon.png")
})

test("the favicon is the logo's box in the logo's token colors, with VW drawn in it (#138)", () => {
  expect(svg.documentElement.getAttribute("viewBox")).toBe("0 0 32 32")
  const fills = [...svg.querySelectorAll("rect, g")].map(e =>
    same(e.getAttribute("fill")!),
  )
  // Rim, ring, the lit box, and the letters.
  expect(fills).toEqual([
    token("color-broadcast-logo"),
    token("color-broadcast-logo-edge"),
    "url(#lit)",
    token("color-broadcast-logo-edge"),
  ])
  const stops = [...svg.querySelectorAll("#lit stop")].map(s =>
    same(s.getAttribute("stop-color")!),
  )
  expect(stops).toEqual([
    token("color-broadcast-logo-top"),
    token("color-broadcast-logo-bottom"),
  ])
  // V and W centered in the box, as much room on each side as above and below.
  const box = svg.querySelector('rect[fill="url(#lit)"]')!
  const center = (start: string, length: string) =>
    Number(box.getAttribute(start)) + Number(box.getAttribute(length)) / 2
  const points = [...svg.querySelectorAll("g > path")].flatMap(path =>
    [...path.getAttribute("d")!.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(
      ([, x, y]) => [Number(x), Number(y)] as const,
    ),
  )
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  expect((Math.min(...xs) + Math.max(...xs)) / 2).toBeCloseTo(
    center("x", "width"),
    1,
  )
  expect((Math.min(...ys) + Math.max(...ys)) / 2).toBeCloseTo(
    center("y", "height"),
    1,
  )
  // V and W as shapes, so no font has to load.
  expect(svg.querySelectorAll("g > path")).toHaveLength(2)
  expect(svg.querySelector("text")).toBeNull()
})

test("the ICO holds one 32px PNG, and the home-screen icon is a 180px PNG (#138)", () => {
  const ico = bytes("public/favicon.ico")
  expect([
    ico.readUInt16LE(0),
    ico.readUInt16LE(2),
    ico.readUInt16LE(4),
  ]).toEqual([0, 1, 1])
  const offset = ico.readUInt32LE(18)
  const inner = ico.subarray(offset)
  expect(inner.subarray(0, 8).toString("hex")).toBe(PNG)
  expect(size(inner)).toEqual([32, 32])
  const apple = bytes("public/apple-touch-icon.png")
  expect(apple.subarray(0, 8).toString("hex")).toBe(PNG)
  expect(size(apple)).toEqual([180, 180])
})
