/**
 * Where the forecast is for: the address, then the place the viewer chose,
 * then a default until the browser says where it is.
 */

export interface Location {
  latitude: number
  longitude: number
}

/** A named place: one the viewer searched for and chose. */
export interface Place extends Location {
  /** "Denver, Colorado" */
  name: string
}

/** Atlanta, Georgia: the place shown until another is known. */
export const DEFAULT_LOCATION: Location = {
  latitude: 33.749,
  longitude: -84.388,
}

const validCoordinates = (latitude: number, longitude: number) =>
  Number.isFinite(latitude) &&
  Number.isFinite(longitude) &&
  Math.abs(latitude) <= 90 &&
  Math.abs(longitude) <= 180

/** `?lat=34.05&lon=-118.25` as a location, or null when absent or invalid. */
export function locationFromQuery(search: string): Location | null {
  const params = new URLSearchParams(search)
  const lat = params.get("lat")
  const lon = params.get("lon")
  if (lat === null || lon === null || lat.trim() === "" || lon.trim() === "")
    return null
  const latitude = Number(lat)
  const longitude = Number(lon)
  if (!validCoordinates(latitude, longitude)) return null
  return { latitude, longitude }
}

/**
 * The browser's position, or null if it is unavailable or refused. It has no
 * timer: the app shows the default meanwhile, and a prompt answered late
 * still moves it.
 */
export function locationFromBrowser(
  geolocation: Geolocation | undefined,
): Promise<Location | null> {
  if (!geolocation) return Promise.resolve(null)
  return new Promise(resolve => {
    geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({ latitude: coords.latitude, longitude: coords.longitude }),
      () => resolve(null),
      { maximumAge: 30 * 60 * 1000 },
    )
  })
}

/** The `localStorage` key the chosen place is kept under. */
export const PLACE_KEY = "weather-star:place"

/**
 * The place saved on an earlier visit, or null. A store the browser blocks,
 * or one holding something else, reads as nothing saved.
 */
export function savedPlace(storage: Storage | undefined): Place | null {
  try {
    const raw = storage?.getItem(PLACE_KEY)
    if (!raw) return null
    const p = JSON.parse(raw) as Partial<Place>
    if (
      typeof p.name !== "string" ||
      typeof p.latitude !== "number" ||
      typeof p.longitude !== "number" ||
      !validCoordinates(p.latitude, p.longitude)
    )
      return null
    return { name: p.name, latitude: p.latitude, longitude: p.longitude }
  } catch {
    return null
  }
}

/** Keeps `place` for the next visit; null forgets it. A blocked store keeps nothing. */
export function savePlace(storage: Storage | undefined, place: Place | null) {
  try {
    if (place) storage?.setItem(PLACE_KEY, JSON.stringify(place))
    else storage?.removeItem(PLACE_KEY)
  } catch {
    // Private windows and blocked site data: the choice lasts this visit only.
  }
}

/**
 * Open-Meteo's geocoding API: free, keyless and CORS-enabled, and it matches
 * a place name or a ZIP code. `countryCode=US` keeps it to places the
 * National Weather Service forecasts.
 */
const GEOCODER = "https://geocoding-api.open-meteo.com/v1/search"

interface GeocoderResponse {
  results?: {
    name: string
    admin1?: string
    latitude: number
    longitude: number
  }[]
}

/** The US places matching a city name or a ZIP code, best first. */
export async function searchPlaces(
  query: string,
  fetchImpl: typeof fetch = fetch,
): Promise<Place[]> {
  const name = query.trim()
  if (!name) return []
  const params = new URLSearchParams({
    name,
    count: "8",
    countryCode: "US",
    language: "en",
    format: "json",
  })
  const response = await fetchImpl(`${GEOCODER}?${params}`)
  if (!response.ok)
    throw new Error(`The place search answered ${response.status}`)
  const { results = [] } = (await response.json()) as GeocoderResponse
  return results.map(r => ({
    name: [r.name, r.admin1].filter(Boolean).join(", "),
    latitude: r.latitude,
    longitude: r.longitude,
  }))
}
