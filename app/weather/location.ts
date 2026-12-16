/**
 * Where the forecast is for: the address, then the place the viewer chose,
 * then the browser's position whenever it answers, then a default.
 */

export interface Location {
  latitude: number
  longitude: number
}

/** A place the viewer can pick: a geocoder result, or the one they saved. */
export interface Place extends Location {
  /** "Portland, Oregon" */
  name: string
}

/** Atlanta, Georgia: the default when no other location is known. */
export const DEFAULT_LOCATION: Location = {
  latitude: 33.749,
  longitude: -84.388,
}

/** `?lat=34.05&lon=-118.25` as a location, or null when absent or invalid. */
export function locationFromQuery(search: string): Location | null {
  const params = new URLSearchParams(search)
  const lat = params.get("lat")
  const lon = params.get("lon")
  if (lat === null || lon === null || lat.trim() === "" || lon.trim() === "")
    return null
  const latitude = Number(lat)
  const longitude = Number(lon)
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    Math.abs(latitude) > 90 ||
    Math.abs(longitude) > 180
  )
    return null
  return { latitude, longitude }
}

/**
 * The browser's position, or null if it is unavailable, refused or slow. The
 * Geolocation API's own timeout starts only once permission is granted, so a
 * prompt left unanswered (or dismissed, in browsers that then call neither
 * callback) would wait forever; a timer of our own settles it as null.
 */
export function locationFromBrowser(
  geolocation: Geolocation | undefined,
  timeoutMs = 8000,
): Promise<Location | null> {
  if (!geolocation) return Promise.resolve(null)
  return new Promise(resolve => {
    const timer = setTimeout(() => resolve(null), timeoutMs)
    const settle = (location: Location | null) => {
      clearTimeout(timer)
      resolve(location)
    }
    geolocation.getCurrentPosition(
      ({ coords }) =>
        settle({ latitude: coords.latitude, longitude: coords.longitude }),
      () => settle(null),
      { timeout: timeoutMs, maximumAge: 30 * 60 * 1000 },
    )
  })
}

/**
 * The window's local storage, or undefined where the browser blocks it: with
 * site data blocked, or in a sandboxed frame, reading the property throws.
 */
export function browserStorage(win: Window = window): Storage | undefined {
  try {
    return win.localStorage
  } catch {
    return undefined
  }
}

const SAVED_KEY = "weather-star:place"

/** The place the viewer chose on an earlier visit, or null. */
export function savedPlace(storage: Storage | undefined): Location | null {
  try {
    const value: unknown = JSON.parse(storage?.getItem(SAVED_KEY) ?? "null")
    const place = value as Partial<Place> | null
    // A place picked by name, or a position the browser gave, which has none.
    if (
      (place?.name === undefined || typeof place.name === "string") &&
      locationFromQuery(`?lat=${place?.latitude}&lon=${place?.longitude}`)
    )
      return place as Location
  } catch {
    // Storage that is blocked, full or holding junk is the same as none.
  }
  return null
}

/**
 * Keeps the place set, a picked place or the browser's position, for the
 * next visit; null forgets it.
 */
export function savePlace(
  storage: Storage | undefined,
  place: Location | null,
) {
  try {
    if (place) storage?.setItem(SAVED_KEY, JSON.stringify(place))
    else storage?.removeItem(SAVED_KEY)
  } catch {
    // A browser that refuses storage still shows the place this visit.
  }
}

interface GeocodeResponse {
  results?: {
    name: string
    admin1?: string
    latitude: number
    longitude: number
  }[]
}

/**
 * US places matching a city or ZIP, from Open-Meteo's keyless, CORS-enabled
 * geocoder; the NWS covers the US only, so nothing else is offered.
 */
export async function searchPlaces(
  query: string,
  fetchImpl: typeof fetch = fetch,
): Promise<Place[]> {
  const name = query.trim()
  if (!name) return []
  const params = new URLSearchParams({
    name,
    count: "6",
    countryCode: "US",
    language: "en",
    format: "json",
  })
  const response = await fetchImpl(
    `https://geocoding-api.open-meteo.com/v1/search?${params}`,
  )
  if (!response.ok)
    throw new Error(`The place search answered ${response.status}`)
  const { results = [] } = (await response.json()) as GeocodeResponse
  return results.map(r => ({
    name: [r.name, r.admin1].filter(Boolean).join(", "),
    latitude: r.latitude,
    longitude: r.longitude,
  }))
}
