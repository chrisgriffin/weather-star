import { SCREEN, type ScreenSize } from "../screen-size"
import type { Location } from "../weather/location"

/** The radar screen's own header, taller than the other screens'. */
const HEADER = 108

/**
 * The map's size on a screen this size: everything under the radar's own
 * header, edge to edge and down to the bottom of the screen.
 */
export const mapFor = ({ width, height }: ScreenSize): ScreenSize => ({
  width,
  height: height - HEADER,
})

/** The map on a 640 by 480 screen, which every city label is chosen for. */
export const MAP = mapFor(SCREEN)
/** Web Mercator zoom: about 650 km across the map, a region around a city. */
export const ZOOM = 7
const TILE = 256

/** The whole world's width in pixels at `ZOOM`. */
const WORLD = TILE * 2 ** ZOOM

/** A place's position in Web Mercator world pixels at `ZOOM`. */
export function toWorld({ latitude, longitude }: Location): [number, number] {
  const sin = Math.sin((latitude * Math.PI) / 180)
  return [
    ((longitude + 180) / 360) * WORLD,
    (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * WORLD,
  ]
}

/** The place at a position in world pixels: `toWorld` undone. */
export function fromWorld([x, y]: [number, number]): Location {
  const n = Math.PI - (2 * Math.PI * y) / WORLD
  return {
    latitude: (Math.atan(Math.sinh(n)) * 180) / Math.PI,
    longitude: (x / WORLD) * 360 - 180,
  }
}

/**
 * Projects a place onto the map centered on `center`: pixels from the map's
 * top left corner, the same grid the radar tiles are drawn on.
 */
export function projector(center: Location, map = MAP) {
  const [cx, cy] = toWorld(center)
  const left = cx - map.width / 2
  const top = cy - map.height / 2
  return {
    project: (place: Location): [number, number] => {
      const [x, y] = toWorld(place)
      return [x - left, y - top]
    },
    unproject: ([x, y]: [number, number]) => fromWorld([x + left, y + top]),
    left,
    top,
  }
}

export interface Tile {
  x: number
  y: number
  /** Where the tile's top left corner falls on the map, in pixels. */
  left: number
  top: number
}

/** The tiles that cover a map this size centered on `center`. */
export function tilesFor(center: Location, map = MAP): Tile[] {
  const { left, top } = projector(center, map)
  const tiles: Tile[] = []
  for (let y = Math.floor(top / TILE); y * TILE < top + map.height; y++)
    for (let x = Math.floor(left / TILE); x * TILE < left + map.width; x++)
      tiles.push({ x, y, left: x * TILE - left, top: y * TILE - top })
  return tiles
}

/**
 * The radar loop's frames, oldest first: Iowa State's NEXRAD base
 * reflectivity mosaic, every ten minutes for the last fifty. Keyless, and
 * served with `Access-Control-Allow-Origin: *`.
 */
export const RADAR_FRAMES = ["-m50m", "-m40m", "-m30m", "-m20m", "-m10m", ""]

export const radarTileUrl = (frame: string, { x, y }: Tile) =>
  `https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/nexrad-n0q-900913${frame}/${ZOOM}/${x}/${y}.png`
