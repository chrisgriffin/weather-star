import { expect, test } from "vitest"

import {
  fromWorld,
  MAP,
  mapFor,
  projector,
  RADAR_FRAMES,
  radarTileUrl,
  tilesFor,
  toWorld,
  ZOOM,
} from "./map"

const atlanta = { latitude: 33.749, longitude: -84.388 }

test("places a point on the Web Mercator grid the radar tiles use (#60)", () => {
  // The tile with Atlanta in it at zoom 7, as the tile server numbers it.
  const [x, y] = toWorld(atlanta)
  expect(Math.floor(x / 256)).toBe(33)
  expect(Math.floor(y / 256)).toBe(51)
  expect(toWorld({ latitude: 0, longitude: 0 }, 0)).toEqual([128, 128])
})

test("undoes its own projection (#60)", () => {
  const back = fromWorld(toWorld(atlanta))
  expect(back.latitude).toBeCloseTo(atlanta.latitude, 6)
  expect(back.longitude).toBeCloseTo(atlanta.longitude, 6)
})

test("puts the center in the middle of the map, north up and east right (#60)", () => {
  const { project, unproject } = projector(atlanta)
  expect(project(atlanta)).toEqual([MAP.width / 2, MAP.height / 2])
  const [nx, ny] = project({ latitude: 34.5, longitude: -84.388 })
  expect(nx).toBeCloseTo(MAP.width / 2)
  expect(ny).toBeLessThan(MAP.height / 2)
  expect(project({ latitude: 33.749, longitude: -83 })[0]).toBeGreaterThan(
    MAP.width / 2,
  )
  expect(unproject([0, 0]).latitude).toBeGreaterThan(atlanta.latitude)
})

test.each([
  ["the 640 by 480 screen's map (#60)", MAP],
  ["a wide screen's map (#112)", mapFor({ width: 1100, height: 480 })],
  ["a tall screen's map (#112)", mapFor({ width: 640, height: 900 })],
])("covers %s with tiles and no more", (_, map) => {
  const tiles = tilesFor(atlanta, ZOOM, map)
  for (const t of tiles) {
    expect(t.left).toBeLessThan(map.width)
    expect(t.top).toBeLessThan(map.height)
    expect(t.left + 256).toBeGreaterThan(0)
    expect(t.top + 256).toBeGreaterThan(0)
  }
  // Every corner of the map lies inside some tile.
  for (const [cx, cy] of [
    [0, 0],
    [map.width - 1, 0],
    [0, map.height - 1],
    [map.width - 1, map.height - 1],
  ])
    expect(
      tiles.some(
        t =>
          cx >= t.left && cx < t.left + 256 && cy >= t.top && cy < t.top + 256,
      ),
    ).toBe(true)
})

test("the map is the screen under the radar's 108px header (#112)", () => {
  expect(MAP).toEqual({ width: 640, height: 372 })
  expect(mapFor({ width: 853, height: 480 })).toEqual({
    width: 853,
    height: 372,
  })
})

test("loops the last fifty minutes of radar, oldest first, ending on now (#60)", () => {
  expect(RADAR_FRAMES).toHaveLength(6)
  expect(RADAR_FRAMES.at(-1)).toBe("")
  expect(radarTileUrl("-m50m", { x: 33, y: 51, left: 0, top: 0 })).toBe(
    `https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/nexrad-n0q-900913-m50m/${ZOOM}/33/51.png`,
  )
})
