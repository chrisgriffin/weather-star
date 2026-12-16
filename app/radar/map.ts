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

/** The whole world's width in pixels at `zoom`. */
const worldSize = (zoom: number) => TILE * 2 ** zoom

/** A place's position in Web Mercator world pixels at `zoom`. */
export function toWorld(
  { latitude, longitude }: Location,
  zoom = ZOOM,
): [number, number] {
  const size = worldSize(zoom)
  const sin = Math.sin((latitude * Math.PI) / 180)
  return [
    ((longitude + 180) / 360) * size,
    (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size,
  ]
}

/** The place at a position in world pixels: `toWorld` undone. */
export function fromWorld([x, y]: [number, number], zoom = ZOOM): Location {
  const size = worldSize(zoom)
  const n = Math.PI - (2 * Math.PI * y) / size
  return {
    latitude: (Math.atan(Math.sinh(n)) * 180) / Math.PI,
    longitude: (x / size) * 360 - 180,
  }
}

/**
 * Projects a place onto the map centered on `center`: pixels from the map's
 * top left corner, the same grid the radar tiles are drawn on.
 */
export function projector(center: Location, zoom = ZOOM, map = MAP) {
  const [cx, cy] = toWorld(center, zoom)
  const left = cx - map.width / 2
  const top = cy - map.height / 2
  return {
    project: (place: Location): [number, number] => {
      const [x, y] = toWorld(place, zoom)
      return [x - left, y - top]
    },
    unproject: ([x, y]: [number, number]) =>
      fromWorld([x + left, y + top], zoom),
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
export function tilesFor(center: Location, zoom = ZOOM, map = MAP): Tile[] {
  const { left, top } = projector(center, zoom, map)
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

export const radarTileUrl = (frame: string, { x, y }: Tile, zoom = ZOOM) =>
  `https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/nexrad-n0q-900913${frame}/${zoom}/${x}/${y}.png`
