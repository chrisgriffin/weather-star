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

/** How far inside the map's edge a city must be, so its label fits. */
const MARGIN = 28
/** The least room between two labels' centers, across and down. */
const GAP = { x: 130, y: 64 }
/** The most cities on one map. */
export const MAX_CITIES = 7

/**
 * The cities to label on the map centered on `center`: the largest ones on
 * it, each far enough from those already taken that the labels never
 * overlap. `cities` is `us-cities.json`, built by
 * `scripts/build-radar-cities.mjs`.
 */
export function citiesOnMap(
  center: Location,
  cities: readonly KnownCity[] = US_CITIES,
): KnownCity[] {
  const { project } = projector(center)
  const taken: [KnownCity, number, number][] = []
  for (const city of [...cities].sort((a, b) => b.population - a.population)) {
    if (taken.length === MAX_CITIES) break
    const [x, y] = project(city)
    const inside =
      x >= MARGIN &&
      x <= MAP.width - MARGIN &&
      y >= MARGIN &&
      y <= MAP.height - MARGIN
    const clear = taken.every(
      ([, tx, ty]) => Math.abs(tx - x) >= GAP.x || Math.abs(ty - y) >= GAP.y,
    )
    if (inside && clear) taken.push([city, x, y])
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
