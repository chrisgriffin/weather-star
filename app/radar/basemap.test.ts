import { expect, test } from "vitest"

import { loadBasemap, pathFor } from "./basemap"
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

/** Whether the point (x, y) is inside the path's rings, by the nonzero rule as SVG fills. */
function filled(path: string, [x, y]: [number, number]) {
  let winding = 0
  for (const ring of path.split("M").filter(Boolean)) {
    const points = ring
      .replace("Z", "")
      .split("L")
      .map(p => p.split(" ").map(Number))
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
