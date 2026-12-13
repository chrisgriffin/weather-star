import { expect, test } from "vitest"

import { radarLevel, type RadarColors, smoothRadar } from "./smooth"

// Colors read off Iowa State's NEXRAD base reflectivity tiles.
const CYAN = [111, 214, 232] as const
const TEAL = [89, 214, 179] as const
const GREEN = [60, 214, 109] as const
const DARK_GREEN = [8, 98, 10] as const
const OLIVE = [132, 157, 6] as const
const YELLOW = [255, 235, 0] as const
const ORANGE = [255, 140, 0] as const
const RED = [214, 0, 0] as const
const MAGENTA = [255, 0, 255] as const
const WHITE = [255, 255, 255] as const

const colors: RadarColors = [
  [1, 1, 1],
  [2, 2, 2],
  [3, 3, 3],
]

test("classes radar colors by how heavy they are, leaving out the faintest (#62)", () => {
  const level = ([r, g, b]: readonly number[], a = 255) =>
    radarLevel(r, g, b, a)
  expect(level([0, 0, 0], 0)).toBe(0)
  expect(level(CYAN)).toBe(0)
  expect(level(TEAL)).toBe(0)
  expect(level(GREEN)).toBe(1)
  expect(level(DARK_GREEN)).toBe(1)
  expect(level(OLIVE)).toBe(2)
  expect(level(YELLOW)).toBe(2)
  expect(level(ORANGE)).toBe(2)
  expect(level(RED)).toBe(3)
  expect(level(MAGENTA)).toBe(3)
  expect(level(WHITE)).toBe(3)
  expect(level(GREEN, 40)).toBe(0)
})

/** A width by height image, every pixel transparent but those `paint` sets. */
function image(
  width: number,
  height: number,
  paint: (x: number, y: number) => readonly number[] | null,
) {
  const pixels = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const color = paint(x, y)
      if (color) pixels.set([...color, 255], (y * width + x) * 4)
    }
  return pixels
}

const at = (pixels: Uint8ClampedArray, width: number, x: number, y: number) => [
  ...pixels.subarray((y * width + x) * 4, (y * width + x) * 4 + 4),
]

test("drops lone speckle (#62)", () => {
  const pixels = image(20, 20, (x, y) =>
    (x === 5 && y === 5) || (x === 14 && y === 9) ? GREEN : null,
  )
  const out = smoothRadar(pixels, 20, 20, colors)
  expect(out.some(v => v !== 0)).toBe(false)
})

test("fills an area solid in its level's color, gaps and all (#62)", () => {
  // A green square with every third pixel missing: the dots NEXRAD shows.
  const pixels = image(30, 30, (x, y) =>
    x >= 5 && x < 25 && y >= 5 && y < 25 && (x + y) % 3 ? GREEN : null,
  )
  const out = smoothRadar(pixels, 30, 30, colors)
  for (let y = 8; y < 22; y++)
    for (let x = 8; x < 22; x++)
      expect(at(out, 30, x, y)).toEqual([1, 1, 1, 255])
  expect(at(out, 30, 1, 1)).toEqual([0, 0, 0, 0])
  expect(at(out, 30, 28, 15)).toEqual([0, 0, 0, 0])
})

test("nests heavier cores inside lighter areas (#62)", () => {
  const pixels = image(40, 40, (x, y) => {
    const d = Math.hypot(x - 20, y - 20)
    if (d < 4) return RED
    if (d < 9) return YELLOW
    if (d < 15) return GREEN
    return null
  })
  const out = smoothRadar(pixels, 40, 40, colors)
  expect(at(out, 40, 20, 20)).toEqual([3, 3, 3, 255])
  expect(at(out, 40, 20, 26)).toEqual([2, 2, 2, 255])
  expect(at(out, 40, 20, 31)).toEqual([1, 1, 1, 255])
  expect(at(out, 40, 20, 38)).toEqual([0, 0, 0, 0])
})
