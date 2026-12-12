/** Where the forecast is for: the address, then the browser, then a default. */

export interface Location {
  latitude: number
  longitude: number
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

/** The address's `lat`/`lon`, else the browser's position, else the default. */
export async function resolveLocation(
  search: string,
  geolocation: Geolocation | undefined,
): Promise<Location> {
  return (
    locationFromQuery(search) ??
    (await locationFromBrowser(geolocation)) ??
    DEFAULT_LOCATION
  )
}
