import type { Condition } from "../../components/condition-icon"
import type { Location } from "../weather/location"
import { type Fetch, loadCurrentConditions } from "../weather/nws"
import { MAP, projector } from "./map"
import US_CITIES from "./us-cities.json"

export interface KnownCity {
  name: string
  latitude: number
  longitude: number
  population: number
}

export interface RadarCity {
  /** The city alone, "Macon", as the map labels it. */
  name: string
  location: Location
  /** °F */
  temperature: number
  sky: { condition: Condition; night: boolean } | null
}

/** A label's text size: `--ws-font-size-3xl`, as the broadcasts' maps set city names large. */
export const LABEL_FONT_PX = 30
/** A label's sky icon, about twice the text's height, as on the broadcasts' maps. */
export const LABEL_ICON_PX = 56
/**
 * The width of one character of a label: Courier is monospaced at 0.6em, and
 * the labels track it in by 0.08em, as tight as the broadcasts' lettering.
 */
export const LABEL_TRACKING_EM = -0.08
const CHAR = LABEL_FONT_PX * (0.6 + LABEL_TRACKING_EM)
/**
 * A label's size: the name's line (line-height 1) over the reading's, whose
 * icon sets its height; the reading is "100°" and its icon, 4px apart.
 */
const LABEL = {
  height: LABEL_FONT_PX + LABEL_ICON_PX,
  reading: 4 * CHAR + 4 + LABEL_ICON_PX,
}
/** The least room between a label and the map's edge or another label. */
const ROOM = 4
/** The most cities on one map. */
export const MAX_CITIES = 7

export interface Box {
  left: number
  right: number
  top: number
  bottom: number
}

/** The box the label of `name`, centered on (x, y), covers on the map. */
export function labelBox(name: string, x: number, y: number): Box {
  const half = Math.max(name.length * CHAR, LABEL.reading) / 2
  const down = LABEL.height / 2
  return { left: x - half, right: x + half, top: y - down, bottom: y + down }
}

/** Whether `a` and `b` come within `ROOM` of each other. */
export const crowds = (a: Box, b: Box) =>
  a.left < b.right + ROOM &&
  b.left < a.right + ROOM &&
  a.top < b.bottom + ROOM &&
  b.top < a.bottom + ROOM

/**
 * The cities to label on the map centered on `center`: the city the map is
 * centered on first, whatever its size, then the largest ones whose whole
 * label fits on it, clear of the legend and of the labels already taken.
 * The center city is the nearest one whose label would cover the map's
 * center; a center no label covers has none. `cities` is `us-cities.json`,
 * built by `scripts/build-radar-cities.mjs`.
 */
export function citiesOnMap(
  center: Location,
  cities: readonly KnownCity[] = US_CITIES,
): KnownCity[] {
  const { project } = projector(center)
  const [cx, cy] = [MAP.width / 2, MAP.height / 2]
  const away = (city: KnownCity) => {
    const [x, y] = project(city)
    return Math.hypot(x - cx, y - cy)
  }
  const covers = (city: KnownCity) => {
    const box = labelBox(city.name, ...project(city))
    return (
      box.left <= cx && cx <= box.right && box.top <= cy && cy <= box.bottom
    )
  }
  const home = cities
    .filter(covers)
    .reduce<KnownCity | null>(
      (near, city) => (near && away(near) <= away(city) ? near : city),
      null,
    )
  const byPopulation = [...cities]
    .filter(city => city !== home)
    .sort((a, b) => b.population - a.population)
  const order = home ? [home, ...byPopulation] : byPopulation
  const taken: [KnownCity, Box][] = []
  for (const city of order) {
    if (taken.length === MAX_CITIES) break
    const box = labelBox(city.name, ...project(city))
    const inside =
      box.left >= ROOM &&
      box.right <= MAP.width - ROOM &&
      box.top >= ROOM &&
      box.bottom <= MAP.height - ROOM
    const clear = taken.every(([, other]) => !crowds(box, other))
    if (inside && clear) taken.push([city, box])
  }
  return taken.map(([city]) => city)
}

/**
 * The cities the Local Radar map labels, each with its latest observation.
 * A city whose observation fails or has no temperature is left off; the
 * list may be empty, and the radar still shows.
 */
export async function loadRadarCities(
  center: Location,
  fetchImpl: Fetch = fetch,
  cities: readonly KnownCity[] = US_CITIES,
): Promise<RadarCity[]> {
  const chosen = citiesOnMap(center, cities)
  const readings = await Promise.allSettled(
    chosen.map(city => loadCurrentConditions(city, fetchImpl)),
  )
  return chosen.flatMap((city, i) => {
    const reading = readings[i]
    if (reading.status !== "fulfilled") return []
    const { temperature, sky } = reading.value
    if (temperature === null) return []
    const { name, latitude, longitude } = city
    return [{ name, location: { latitude, longitude }, temperature, sky }]
  })
}
