import { expect, test } from "vitest"

import { loadBasemap, pathFor } from "./basemap"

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
