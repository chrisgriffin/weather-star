import { expect, test } from "vitest"

import { loadBasemap, pathFor, SEAM_BAND } from "./basemap"
import { MAP, projector, ZOOM } from "./map"

const shift = ({
  latitude,
  longitude,
}: {
  latitude: number
  longitude: number
}) => [longitude * 10, -latitude * 10] as [number, number]

test("draws a polygon's rings closed and a line open (#60)", () => {
  expect(
    pathFor(
      {
        type: "Polygon",
        coordinates: [
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 0],
          ],
        ],
      },
      shift,
    ),
  ).toBe("M0.0 0.0L10.0 0.0L10.0 -10.0L0.0 0.0Z")
  expect(
    pathFor(
      {
        type: "LineString",
        coordinates: [
          [0, 0],
          [2, 1],
        ],
      },
      shift,
    ),
  ).toBe("M0.0 0.0L20.0 -10.0")
})

test("draws the states across a wide screen's whole map (#112)", async () => {
  const wide = { width: 1700, height: 372 }
  const map = await loadBasemap({ latitude: 33.749, longitude: -84.388 }, wide)
  const xs = map.borders
    .split(/[ML]/)
    .filter(Boolean)
    .map(p => Number(p.split(" ")[0]))
  // Lines reach the far right third of the map, past what a 640-wide map loads.
  expect(xs.some(x => x > 1300 && x < wide.width)).toBe(true)
})

test("loads the states around a place as land and borders (#60)", async () => {
  const map = await loadBasemap({ latitude: 33.749, longitude: -84.388 })
  expect(map.land).toMatch(/^M/)
  expect(map.borders).toMatch(/^M/)
  // Georgia's line with Alabama runs through the map, west of Atlanta.
  const onMap = map.borders
    .split(/[ML]/)
    .filter(Boolean)
    .map(p => p.split(" ").map(Number))
    .filter(([x, y]) => x > 0 && x < 540 && y > 0 && y < 292)
  expect(onMap.length).toBeGreaterThan(20)
})

type Ring = { points: number[][]; top: number; bottom: number }
const parsed = new Map<string, Ring[]>()

/** A path's rings, each with its vertical extent, parsed once per path. */
function ringsOf(path: string): Ring[] {
  let rings = parsed.get(path)
  if (!rings) {
    rings = path
      .split("M")
      .filter(Boolean)
      .map(ring => {
        const points = ring
          .replace("Z", "")
          .split("L")
          .map(p => p.split(" ").map(Number))
        const ys = points.map(([, y]) => y)
        return { points, top: Math.min(...ys), bottom: Math.max(...ys) }
      })
    parsed.set(path, rings)
  }
  return rings
}

/** Whether the point (x, y) is inside the path's rings, by the nonzero rule as SVG fills. */
function filled(path: string, [x, y]: [number, number]) {
  let winding = 0
  for (const { points, top, bottom } of ringsOf(path)) {
    if (y < top || y > bottom) continue
    for (let i = 0; i < points.length; i++) {
      const [x1, y1] = points[i]
      const [x2, y2] = points[(i + 1) % points.length]
      if (y1 <= y && y2 > y && (x2 - x1) * (y - y1) - (x - x1) * (y2 - y1) > 0)
        winding += 1
      else if (
        y1 > y &&
        y2 <= y &&
        (x2 - x1) * (y - y1) - (x - x1) * (y2 - y1) < 0
      )
        winding -= 1
    }
  }
  return winding !== 0
}

test.each([
  // Windsor, Ontario, across the river from Detroit.
  [
    "Detroit",
    { latitude: 42.331, longitude: -83.046 },
    { latitude: 42.25, longitude: -82.95 },
  ],
  // Ciudad Juárez, across the Rio Grande from El Paso.
  [
    "El Paso",
    { latitude: 31.762, longitude: -106.485 },
    { latitude: 31.69, longitude: -106.42 },
  ],
  // Tijuana, south of San Diego.
  [
    "San Diego",
    { latitude: 32.716, longitude: -117.161 },
    { latitude: 32.51, longitude: -117.02 },
  ],
])(
  "near %s, the neighbor across the border is land, with a border line (#151)",
  async (_, center, abroad) => {
    const { project } = projector(center, ZOOM, MAP)
    const map = await loadBasemap(center)
    expect(filled(map.land, project(abroad))).toBe(true)
    expect(filled(map.land, project(center))).toBe(true)
  },
)

test("the ocean stays water (#151)", async () => {
  const center = { latitude: 32.716, longitude: -117.161 }
  const { project } = projector(center, ZOOM, MAP)
  const map = await loadBasemap(center)
  expect(filled(map.land, project({ latitude: 32.6, longitude: -117.6 }))).toBe(
    false,
  )
})

test("the Great Lakes stay water, on Canada's side too (#151)", async () => {
  const center = { latitude: 42.331, longitude: -83.046 }
  const { project } = projector(center, ZOOM, MAP)
  const map = await loadBasemap(center)
  // Lake Erie's Canadian half, south of Ontario's shore: land under it, a lake over it.
  const erie = project({ latitude: 42.2, longitude: -81.9 })
  expect(filled(map.land, erie)).toBe(true)
  expect(filled(map.lakes, erie)).toBe(true)
  // Windsor is land, with no lake over it.
  expect(
    filled(map.lakes, project({ latitude: 42.25, longitude: -82.95 })),
  ).toBe(false)
})

/** Points every 3px along a path's lines. */
const along = (path: string) =>
  path
    .split("M")
    .filter(Boolean)
    .flatMap(l => {
      const points = l.split("L").map(p => p.split(" ").map(Number))
      return points.slice(1).flatMap(([x2, y2], i) => {
        const [x1, y1] = points[i]
        const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 3))
        return Array.from(
          { length: steps },
          (_, s) =>
            [x1 + ((x2 - x1) * s) / steps, y1 + ((y2 - y1) * s) / steps] as [
              number,
              number,
            ],
        )
      })
    })

test.each([
  ["El Paso", { latitude: 31.762, longitude: -106.485 }],
  ["Laredo", { latitude: 27.506, longitude: -99.507 }],
  ["San Diego", { latitude: 32.716, longitude: -117.161 }],
  ["Grand Forks", { latitude: 47.925, longitude: -97.032 }],
  ["Buffalo", { latitude: 42.886, longitude: -78.878 }],
  ["Detroit", { latitude: 42.331, longitude: -83.046 }],
])(
  "near %s, no water shows where the states and the neighbor part (#151)",
  async (_, center) => {
    const map = await loadBasemap(center)
    expect(map.seam).toMatch(/^M/)
    const band = along(map.seamBand).filter(
      ([x, y]) => x >= 0 && x < MAP.width && y >= 0 && y < MAP.height,
    )
    expect(band.length).toBeGreaterThan(20)
    // What the screen draws as land: the land, and the seam inside the band.
    const near = ([x, y]: [number, number]) =>
      band.some(([bx, by]) => Math.hypot(x - bx, y - by) <= SEAM_BAND / 2)
    const drawn = (p: [number, number]) =>
      filled(map.land, p) || (filled(map.seam, p) && near(p))
    const misses = band
      .flatMap(([x, y]) =>
        [2, 4].flatMap(d => [
          [x + d, y] as [number, number],
          [x - d, y] as [number, number],
          [x, y + d] as [number, number],
          [x, y - d] as [number, number],
        ]),
      )
      // Within 4px of a US border, Natural Earth calls it the US, yet it
      // shows as water: a sliver between the two sources.
      .filter(p => filled(map.seam, p) && !drawn(p) && !filled(map.lakes, p))
    expect(misses).toEqual([])
  },
  30000,
)

test("draws no seam where no border is near (#151)", async () => {
  const map = await loadBasemap({ latitude: 33.749, longitude: -84.388 })
  expect(map.seam).toBe("")
  expect(map.seamBand).toBe("")
})
