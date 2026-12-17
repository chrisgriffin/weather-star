/**
 * The point's forecast, its active alerts and the travel cities' forecasts,
 * from the same keyless api.weather.gov the current conditions come from.
 */
import type { Units } from "../settings"
import type { Location } from "./location"
import {
  API,
  type CurrentConditions,
  type Fetch,
  getJson,
  loadPoint,
  NwsError,
  placeOf,
  skyFromIcon,
} from "./nws"

/** One forecast period: "Tonight", "Sunday", "Sunday Night". */
export interface Period {
  name: string
  /** ISO 8601 in the point's own offset: "2026-12-13T06:00:00-05:00" */
  startTime: string
  isDaytime: boolean
  /** °F */
  temperature: number
  shortForecast: string
  detailedForecast: string
  sky: CurrentConditions["sky"]
}

/** What the Local and Extended Forecast screens show. */
export interface Forecast {
  /** "Atlanta, GA", or null when the point names no place. */
  place: string | null
  periods: Period[]
  /** Active alerts' events for the point: "Wind Chill Advisory". */
  alerts: string[]
}

/** One day of the Extended Forecast: its daytime high and the night's low. */
export interface ForecastDay {
  /** "SUN" */
  name: string
  sky: CurrentConditions["sky"]
  shortForecast: string
  /** °F; null when the forecast starts after that day's daytime period. */
  high: number | null
  /** °F; null when the forecast ends before that night. */
  low: number | null
}

/** A travel city and its forecast for today, or tonight once the day is out. */
export interface TravelCity {
  name: string
  sky: CurrentConditions["sky"]
  high: number | null
  low: number | null
}

interface ForecastResponse {
  properties: {
    periods: {
      name: string
      startTime: string
      isDaytime: boolean
      temperature: number
      temperatureUnit?: string
      shortForecast: string
      detailedForecast: string
      icon?: string
    }[]
  }
}

interface AlertsResponse {
  features: { properties: { event?: string } }[]
}

/** °F whatever unit the period was given in, unrounded: the screens round (#94). */
const fahrenheit = (value: number, unit = "F") =>
  unit === "C" ? (value * 9) / 5 + 32 : value

async function periodsAt(
  location: Location,
  fetchImpl: Fetch,
  units: Units,
): Promise<{ place: string | null; periods: Period[] }> {
  const point = await loadPoint(location, fetchImpl)
  const url = point.properties.forecast
  if (!url) throw new NwsError("This point has no forecast")
  // In SI, the service writes the forecast's own words in metric too.
  const { properties } = await getJson<ForecastResponse>(
    units === "metric" ? `${url}?units=si` : url,
    fetchImpl,
  )
  return {
    place: placeOf(point),
    periods: properties.periods.map(p => ({
      name: p.name,
      startTime: p.startTime,
      isDaytime: p.isDaytime,
      temperature: fahrenheit(p.temperature, p.temperatureUnit),
      shortForecast: p.shortForecast,
      detailedForecast: p.detailedForecast,
      sky: skyFromIcon(p.icon),
    })),
  }
}

async function alertsAt(
  { latitude, longitude }: Location,
  fetchImpl: Fetch,
): Promise<string[]> {
  try {
    const { features } = await getJson<AlertsResponse>(
      `${API}/alerts/active?point=${latitude.toFixed(4)},${longitude.toFixed(4)}`,
      fetchImpl,
    )
    const events = features.map(f => f.properties.event).filter(Boolean)
    return [...new Set(events as string[])]
  } catch {
    // An alert is a heading on the forecast; the forecast stands without it.
    return []
  }
}

/**
 * The point's forecast periods and its active alerts. With `metric`, the
 * periods' words are the service's metric ones; their temperatures stay °F,
 * converted from the service's °C without rounding.
 */
export async function loadForecast(
  location: Location,
  fetchImpl: Fetch = fetch,
  units: Units = "imperial",
): Promise<Forecast> {
  const [{ place, periods }, alerts] = await Promise.all([
    periodsAt(location, fetchImpl, units),
    alertsAt(location, fetchImpl),
  ])
  return { place, periods, alerts }
}

/** The period's calendar date where the point is: "2026-12-13". */
const dateOf = (period: Period) => period.startTime.slice(0, 10)

/** "SUN", from the period's own date, whatever the period is named. */
const weekdayOf = (period: Period) =>
  new Date(`${dateOf(period)}T12:00:00Z`)
    .toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })
    .toUpperCase()

/**
 * The three days after today: each daytime period with the night after it.
 * Today is the first period's date (after midnight, "Overnight" starts it), and
 * is skipped, as the screens it recalls did, since Local Forecast has it.
 */
export function extendedDays(periods: Period[], count = 3): ForecastDay[] {
  const today = periods[0] && dateOf(periods[0])
  const days: ForecastDay[] = []
  periods.forEach((period, i) => {
    if (!period.isDaytime || dateOf(period) === today) return
    const night = periods[i + 1]
    days.push({
      name: weekdayOf(period),
      sky: period.sky,
      shortForecast: period.shortForecast,
      high: period.temperature,
      low: night && !night.isDaytime ? night.temperature : null,
    })
  })
  return days.slice(0, count)
}

/** The fixed cities the Travel Forecast cycles, as the broadcasts' did. */
export const TRAVEL_CITIES: (Location & { name: string })[] = [
  { name: "Atlanta", latitude: 33.749, longitude: -84.388 },
  { name: "Boston", latitude: 42.3601, longitude: -71.0589 },
  { name: "Chicago", latitude: 41.8781, longitude: -87.6298 },
  { name: "Dallas", latitude: 32.7767, longitude: -96.797 },
  { name: "Denver", latitude: 39.7392, longitude: -104.9903 },
  { name: "Los Angeles", latitude: 34.0522, longitude: -118.2437 },
  { name: "New York", latitude: 40.7128, longitude: -74.006 },
  { name: "Seattle", latitude: 47.6062, longitude: -122.3321 },
]

/** Today's high and tonight's low; after dark, tonight's low and tomorrow's high. */
function travelOf(name: string, periods: Period[]): TravelCity {
  const [first, second] = periods
  const day = first?.isDaytime ? first : second
  const night = first?.isDaytime ? second : first
  return {
    name,
    sky: (day ?? night)?.sky ?? null,
    high: day?.temperature ?? null,
    low: night?.temperature ?? null,
  }
}

/** Each travel city's forecast; a city whose forecast fails is left out. */
export async function loadTravel(
  cities = TRAVEL_CITIES,
  fetchImpl: Fetch = fetch,
): Promise<TravelCity[]> {
  const results = await Promise.allSettled(
    cities.map(async city =>
      travelOf(
        city.name,
        (await periodsAt(city, fetchImpl, "imperial")).periods,
      ),
    ),
  )
  const loaded = results.flatMap(r =>
    r.status === "fulfilled" ? [r.value] : [],
  )
  if (!loaded.length) throw new NwsError("No travel city's forecast loaded")
  return loaded
}
