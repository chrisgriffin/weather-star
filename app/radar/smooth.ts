/** A level's paint, red, green and blue: light, moderate, heavy in turn. */
export type RadarColors = readonly [
  readonly number[],
  readonly number[],
  readonly number[],
]

/** How far each pixel's neighborhood reaches: a 5 by 5 box. */
const RADIUS = 2
/** The share of a neighborhood at a level or above that keeps the pixel there. */
const KEEP = 0.5

/**
 * How heavy a radar pixel is, by its hue on NEXRAD's reflectivity scale: 0
 * none (transparent, or the faint blue and cyan returns), 1 light (greens),
 * 2 moderate (olive, yellow, orange), 3 heavy (red, magenta, white).
 */
export function radarLevel(r: number, g: number, b: number, a: number) {
  if (a < 128) return 0
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const chroma = max - min
  if (!max || chroma / max < 0.2) return max > 200 ? 3 : 0
  const hue =
    max === r
      ? (60 * ((g - b) / chroma) + 360) % 360
      : max === g
        ? 60 * (2 + (b - r) / chroma)
        : 60 * (4 + (r - g) / chroma)
  if (hue < 20 || hue >= 250) return 3
  if (hue < 100) return 2
  if (hue < 160) return 1
  return 0
}

/** Each pixel's mean over the square `RADIUS` around it, edges clamped. */
function boxBlur(values: Float32Array, width: number, height: number) {
  const across = new Float32Array(values.length)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      let sum = 0
      for (let d = -RADIUS; d <= RADIUS; d++)
        sum += values[y * width + Math.min(width - 1, Math.max(0, x + d))]
      across[y * width + x] = sum
    }
  const out = new Float32Array(values.length)
  const area = (2 * RADIUS + 1) ** 2
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      let sum = 0
      for (let d = -RADIUS; d <= RADIUS; d++)
        sum += across[Math.min(height - 1, Math.max(0, y + d)) * width + x]
      out[y * width + x] = sum / area
    }
  return out
}

/**
 * Turns raw radar pixels (RGBA, `width` by `height`) into the broadcasts'
 * solid areas: each pixel is classed light, moderate or heavy, each level's
 * area is smoothed so lone pixels drop out and gaps between them fill, and
 * every pixel is painted in the heaviest level it keeps, or left clear.
 */
export function smoothRadar(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  colors: RadarColors,
) {
  const size = width * height
  const levels = new Uint8Array(size)
  for (let i = 0; i < size; i++)
    levels[i] = radarLevel(
      pixels[i * 4],
      pixels[i * 4 + 1],
      pixels[i * 4 + 2],
      pixels[i * 4 + 3],
    )

  const out = new Uint8ClampedArray(size * 4)
  colors.forEach((color, index) => {
    const level = index + 1
    const mask = new Float32Array(size)
    for (let i = 0; i < size; i++) mask[i] = levels[i] >= level ? 1 : 0
    const coverage = boxBlur(mask, width, height)
    for (let i = 0; i < size; i++)
      if (coverage[i] >= KEEP) out.set([...color, 255], i * 4)
  })
  return out
}
