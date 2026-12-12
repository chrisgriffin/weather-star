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
