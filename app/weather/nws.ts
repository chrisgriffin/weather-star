/**
 * The National Weather Service's public API (api.weather.gov): free, keyless
 * and CORS-enabled, so the browser calls it directly. A location becomes a
 * forecast point, the point names its nearest observation stations, and the
 * first station's latest observation is the current conditions. The point
 * also names its forecast, whose periods feed the Local and Extended Forecast
 * screens, and the active alerts are asked for by the point.
 */
import type { Condition } from "../../components/condition-icon"
import type { Location } from "./location"
import {
  type Quantity,
  toCompass,
  toFahrenheit,
  toFeet,
  toInchesOfMercury,
  toMiles,
  toMph,
  toPercent,
} from "./units"

const API = "https://api.weather.gov"

type Fetch = typeof fetch

/** How many of the nearest stations to try before giving up. */
const STATIONS_TRIED = 3

/** The pressure trend compares the latest reading with one this much older. */
const TREND_HOURS = 3

/** The older reading counts only if it is at most this much earlier still. */
const TREND_WINDOW_HOURS = 1

/** A change of this many hundredths of an inHg or less is steady. */
const TREND_THRESHOLD_HUNDREDTHS = 2

/** A sky to draw with `ConditionIcon`. */
export interface Sky {
  condition: Condition
  night: boolean
}

/** What the Current Conditions screen shows, in US units. */
export interface CurrentConditions {
  /** The forecast point's nearest place, "Atlanta, GA". */
  place: string
  /** The observing station's name. */
  station: string
  /** The point's IANA time zone, for the clock. */
  timeZone: string | null
  observedAt: string | null
  description: string | null
  /** °F */
  temperature: number | null
  /** °F */
  dewpoint: number | null
  /** % */
  humidity: number | null
  windDirection: string | null
  /** mph */
  windSpeed: number | null
  /** mph */
  windGust: number | null
  /** inHg */
  pressure: number | null
  /** miles */
  visibility: number | null
  /**
   * Feet to the lowest broken or overcast layer, "unlimited" when there is
   * none, and null when the station reports no sky at all.
   */
  ceiling: number | "unlimited" | null
  /** The heat index or the wind chill, whichever the station reports. */
  feelsLike: { label: "Heat Index" | "Wind Chill"; value: number } | null
  /** The sky to draw: from the observation's icon, else its cloud layers. */
  sky: Sky | null
  /** Which way the pressure moved over the last three hours. */
  pressureTrend: "rising" | "falling" | "steady" | null
}

export class NwsError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message)
    this.name = "NwsError"
  }
}

interface PointResponse {
  properties: {
    observationStations: string
    forecast?: string
    timeZone?: string
    relativeLocation?: { properties?: { city?: string; state?: string } }
  }
}

interface StationsResponse {
  features: { properties: { stationIdentifier: string; name: string } }[]
}

interface CloudLayer {
  base?: Quantity
  amount?: string
}

interface ObservationResponse {
  properties: {
    timestamp?: string
    textDescription?: string
    temperature?: Quantity
    dewpoint?: Quantity
    relativeHumidity?: Quantity
    windDirection?: Quantity
    windSpeed?: Quantity
    windGust?: Quantity
    barometricPressure?: Quantity
    visibility?: Quantity
    heatIndex?: Quantity
    windChill?: Quantity
    cloudLayers?: CloudLayer[] | null
    icon?: string | null
  }
}

interface ObservationsResponse {
  features: {
    properties: { barometricPressure?: Quantity; timestamp?: string }
  }[]
}

async function getJson<T>(url: string, fetchImpl: Fetch): Promise<T> {
  const response = await fetchImpl(url, {
    headers: { Accept: "application/geo+json" },
  })
  if (!response.ok)
    throw new NwsError(
      `The weather service answered ${response.status}`,
      response.status,
    )
  return (await response.json()) as T
}

/** Feet to the lowest broken, overcast or obscured layer. */
function ceilingOf(
  layers: CloudLayer[] | null | undefined,
): CurrentConditions["ceiling"] {
  if (!layers?.length) return null
  const bases = layers
    .filter(l => ["BKN", "OVC", "VV"].includes(l.amount ?? ""))
    .map(l => toFeet(l.base))
    .filter((f): f is number => f !== null)
  return bases.length ? Math.min(...bases) : "unlimited"
}

function feelsLikeOf(
  o: ObservationResponse["properties"],
): CurrentConditions["feelsLike"] {
  const heat = toFahrenheit(o.heatIndex)
  if (heat !== null) return { label: "Heat Index", value: heat }
  const chill = toFahrenheit(o.windChill)
  if (chill !== null) return { label: "Wind Chill", value: chill }
  return null
}

/** NWS icon codes, "skc" in ".../icons/land/night/skc?size=medium". */
const ICON_CONDITIONS: [RegExp, Condition][] = [
  [/^(tsra|tornado|hurricane|tropical_storm)/, "thunderstorm"],
  [/snow|blizzard/, "snow"],
  [/rain|fzra|sleet/, "rain"],
  [/^(fog|haze|smoke|dust)/, "fog"],
  [/ovc$/, "cloudy"],
  [/(sct|bkn)$/, "partly-cloudy"],
  [/(skc|few|hot|cold)$/, "clear"],
]

/** The densest layer's cover, as the icon it would have had. */
const LAYER_CONDITIONS: Record<string, Condition> = {
  SKC: "clear",
  CLR: "clear",
  FEW: "clear",
  SCT: "partly-cloudy",
  BKN: "partly-cloudy",
  OVC: "cloudy",
  VV: "fog",
}
const COVER = ["SKC", "CLR", "FEW", "SCT", "BKN", "OVC", "VV"]

/** The hour, 0 to 23, at `iso` in `timeZone`. */
function localHour(iso: string, timeZone: string | null) {
  const hour = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    hourCycle: "h23",
    timeZone: timeZone ?? undefined,
  }).format(new Date(iso))
  return Number(hour)
}

/** The sky an NWS icon URL draws, from its first code; null when unknown. */
function skyOfIcon(icon: string | null | undefined): Sky | null {
  const parts = icon?.split("?")[0].split("/") ?? []
  const at = parts.findIndex(p => p === "day" || p === "night")
  if (at < 0 || !parts[at + 1]) return null
  const code = parts[at + 1].split(",")[0]
  const match = ICON_CONDITIONS.find(([pattern]) => pattern.test(code))
  return match ? { condition: match[1], night: parts[at] === "night" } : null
}

function skyOf(
  o: ObservationResponse["properties"],
  timeZone: string | null,
): CurrentConditions["sky"] {
  const fromIcon = skyOfIcon(o.icon)
  if (fromIcon) return fromIcon
  // An hourly report often has no icon; its cloud layers still tell the sky.
  const densest = (o.cloudLayers ?? [])
    .map(l => l.amount ?? "")
    .sort((a, b) => COVER.indexOf(b) - COVER.indexOf(a))[0]
  const condition = densest && LAYER_CONDITIONS[densest]
  if (!condition || !o.timestamp) return null
  // ponytail: night is 6 PM to 6 AM local, not the real sunset; the icon,
  // when the station sends one, is right.
  const hour = localHour(o.timestamp, timeZone)
  return { condition, night: hour < 6 || hour >= 18 }
}

/**
 * Rising or falling when the pressure moved more than the threshold since the
 * reading nearest to three hours earlier; null when no reading falls in the
 * hour before that mark (a station that was offline has none to compare).
 */
async function pressureTrendOf(
  stationId: string,
  latest: ObservationResponse["properties"],
  fetchImpl: Fetch,
): Promise<CurrentConditions["pressureTrend"]> {
  const now = toInchesOfMercury(latest.barometricPressure)
  if (now === null || !latest.timestamp) return null
  const endMs = Date.parse(latest.timestamp) - TREND_HOURS * 3_600_000
  const startMs = endMs - TREND_WINDOW_HOURS * 3_600_000
  const start = new Date(startMs).toISOString()
  const end = new Date(endMs).toISOString()
  try {
    const { features } = await getJson<ObservationsResponse>(
      `${API}/stations/${stationId}/observations?start=${start}&end=${end}&limit=1`,
      fetchImpl,
    )
    const older = features[0]?.properties
    // The service may still answer with an older reading; never compare it.
    const at = Date.parse(older?.timestamp ?? "")
    if (!(at >= startMs && at <= endMs)) return null
    const then = toInchesOfMercury(older?.barometricPressure)
    if (then === null) return null
    // Both are rounded to hundredths; compare whole hundredths, not floats.
    const change = Math.round((now - then) * 100)
    if (change > TREND_THRESHOLD_HUNDREDTHS) return "rising"
    if (change < -TREND_THRESHOLD_HUNDREDTHS) return "falling"
    return "steady"
  } catch {
    // The trend is a nicety; the conditions stand without it.
    return null
  }
}

/** "33.7490,-84.3880": the API redirects a point with more than four decimals. */
const pointOf = ({ latitude, longitude }: Location) =>
  `${latitude.toFixed(4)},${longitude.toFixed(4)}`

const getPoint = (location: Location, fetchImpl: Fetch) =>
  getJson<PointResponse>(`${API}/points/${pointOf(location)}`, fetchImpl)

/** The forecast point's nearest place, "Atlanta, GA", or null. */
function placeOf(point: PointResponse) {
  const near = point.properties.relativeLocation?.properties
  return [near?.city, near?.state].filter(Boolean).join(", ") || null
}

/** The point, its nearest station and that station's latest observation. */
export async function loadCurrentConditions(
  location: Location,
  fetchImpl: Fetch = fetch,
): Promise<CurrentConditions> {
  const point = await getPoint(location, fetchImpl)
  const stations = await getJson<StationsResponse>(
    point.properties.observationStations,
    fetchImpl,
  )
  const nearest = stations.features.slice(0, STATIONS_TRIED)
  if (!nearest.length)
    throw new NwsError("No observation station near this point")
  // A station can be offline; the next nearest usually is not.
  let failure: unknown
  for (const { properties: station } of nearest) {
    try {
      const { properties: o } = await getJson<ObservationResponse>(
        `${API}/stations/${station.stationIdentifier}/observations/latest`,
        fetchImpl,
      )
      const trend = await pressureTrendOf(
        station.stationIdentifier,
        o,
        fetchImpl,
      )
      return { ...toConditions(point, station, o), pressureTrend: trend }
    } catch (error) {
      failure = error
    }
  }
  throw failure
}

function toConditions(
  point: PointResponse,
  station: StationsResponse["features"][number]["properties"],
  o: ObservationResponse["properties"],
): Omit<CurrentConditions, "pressureTrend"> {
  const timeZone = point.properties.timeZone ?? null
  return {
    place: placeOf(point) ?? station.name,
    station: station.name,
    timeZone,
    observedAt: o.timestamp ?? null,
    description: o.textDescription?.trim() || null,
    temperature: toFahrenheit(o.temperature),
    dewpoint: toFahrenheit(o.dewpoint),
    humidity: toPercent(o.relativeHumidity),
    windDirection: toCompass(o.windDirection),
    windSpeed: toMph(o.windSpeed),
    windGust: toMph(o.windGust),
    pressure: toInchesOfMercury(o.barometricPressure),
    visibility: toMiles(o.visibility),
    ceiling: ceilingOf(o.cloudLayers),
    feelsLike: feelsLikeOf(o),
    sky: skyOf(o, timeZone),
  }
}

interface ForecastResponse {
  properties: {
    periods: {
      name: string
      startTime: string
      isDaytime: boolean
      temperature: number | null
      temperatureUnit?: string
      icon?: string | null
      shortForecast?: string
      detailedForecast?: string
    }[]
  }
}

interface AlertsResponse {
  features: { properties: { event?: string } }[]
}

/** One period of the NWS forecast: "Tonight", "Sunday", "Sunday Night". */
export interface ForecastPeriod {
  name: string
  /** ISO time with the point's own offset, "2026-12-13T06:00:00-05:00". */
  startTime: string
  isDaytime: boolean
  /** °F: the high in a daytime period, the low at night. */
  temperature: number | null
  shortForecast: string
  detailedForecast: string
  sky: Sky | null
}

/** What the Local and Extended Forecast screens show. */
export interface LocalForecast {
  place: string | null
  periods: ForecastPeriod[]
  /** The event of each alert in effect for the point, "Winter Storm Warning". */
  alerts: string[]
}

async function loadPeriods(
  point: PointResponse,
  fetchImpl: Fetch,
): Promise<ForecastPeriod[]> {
  if (!point.properties.forecast)
    throw new NwsError("The weather service has no forecast for this point")
  const { properties } = await getJson<ForecastResponse>(
    point.properties.forecast,
    fetchImpl,
  )
  return properties.periods.map(p => ({
    name: p.name,
    startTime: p.startTime,
    isDaytime: p.isDaytime,
    temperature: toFahrenheit({
      unitCode: p.temperatureUnit === "C" ? "degC" : "degF",
      value: p.temperature,
    }),
    shortForecast: p.shortForecast?.trim() ?? "",
    detailedForecast: p.detailedForecast?.trim() ?? "",
    sky: skyOfIcon(p.icon),
  }))
}

/** The events in effect for the point, each once; none when the ask fails. */
async function loadAlerts(location: Location, fetchImpl: Fetch) {
  try {
    const { features } = await getJson<AlertsResponse>(
      `${API}/alerts/active?point=${pointOf(location)}`,
      fetchImpl,
    )
    const events = features.map(f => f.properties.event?.trim() ?? "")
    return [...new Set(events.filter(Boolean))]
  } catch {
    // The forecast stands without its alert heading.
    return []
  }
}

/** The point's forecast periods and the alerts in effect there. */
export async function loadLocalForecast(
  location: Location,
  fetchImpl: Fetch = fetch,
): Promise<LocalForecast> {
  const [point, alerts] = await Promise.all([
    getPoint(location, fetchImpl),
    loadAlerts(location, fetchImpl),
  ])
  return {
    place: placeOf(point),
    periods: await loadPeriods(point, fetchImpl),
    alerts,
  }
}

/** One day of the Extended Forecast. */
interface ExtendedDay {
  /** "SUN" */
  day: string
  shortForecast: string
  sky: Sky | null
  /** °F, the night before the day. */
  low: number | null
  /** °F */
  high: number | null
}

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]

/** The weekday of a period's own local date, which its `startTime` carries. */
const weekdayOf = (startTime: string) =>
  WEEKDAYS[new Date(`${startTime.slice(0, 10)}T12:00:00Z`).getUTCDay()]

/**
 * The three days after today: each daytime period dated after the first
 * period, with the low from the night just before it.
 */
export function extendedDays(periods: ForecastPeriod[], count = 3) {
  const today = periods[0]?.startTime.slice(0, 10)
  const days: ExtendedDay[] = []
  periods.forEach((p, i) => {
    if (days.length === count || !p.isDaytime) return
    if (p.startTime.slice(0, 10) === today) return
    const night = periods[i - 1]
    days.push({
      day: weekdayOf(p.startTime),
      shortForecast: p.shortForecast,
      sky: p.sky,
      low: night && !night.isDaytime ? night.temperature : null,
      high: p.temperature,
    })
  })
  return days
}

/** A Travel Forecast city: its own point's forecast for the next day and night. */
export interface TravelCity {
  name: string
  sky: Sky | null
  low: number | null
  high: number | null
}

/** The cities the Travel Forecast shows, four to a page. */
export const TRAVEL_CITIES: (Location & { name: string })[] = [
  { name: "New York", latitude: 40.7128, longitude: -74.006 },
  { name: "Boston", latitude: 42.3601, longitude: -71.0589 },
  { name: "Washington", latitude: 38.9072, longitude: -77.0369 },
  { name: "Miami", latitude: 25.7617, longitude: -80.1918 },
  { name: "Chicago", latitude: 41.8781, longitude: -87.6298 },
  { name: "Minneapolis", latitude: 44.9778, longitude: -93.265 },
  { name: "Dallas", latitude: 32.7767, longitude: -96.797 },
  { name: "New Orleans", latitude: 29.9511, longitude: -90.0715 },
  { name: "Denver", latitude: 39.7392, longitude: -104.9903 },
  { name: "Phoenix", latitude: 33.4484, longitude: -112.074 },
  { name: "Los Angeles", latitude: 34.0522, longitude: -118.2437 },
  { name: "Seattle", latitude: 47.6062, longitude: -122.3321 },
]

async function loadTravelCity(
  city: (typeof TRAVEL_CITIES)[number],
  fetchImpl: Fetch,
): Promise<TravelCity> {
  try {
    const periods = await loadPeriods(
      await getPoint(city, fetchImpl),
      fetchImpl,
    )
    // The first day and night ahead, whichever of the two comes first.
    const next = periods.slice(0, 2)
    const day = next.find(p => p.isDaytime)
    const night = next.find(p => !p.isDaytime)
    return {
      name: city.name,
      sky: (day ?? night)?.sky ?? null,
      low: night?.temperature ?? null,
      high: day?.temperature ?? null,
    }
  } catch {
    // One city's failure leaves its row empty, not the screen.
    return { name: city.name, sky: null, low: null, high: null }
  }
}

/** Every travel city's forecast; a city that fails comes back empty. */
export function loadTravelForecast(
  fetchImpl: Fetch = fetch,
  cities = TRAVEL_CITIES,
): Promise<TravelCity[]> {
  return Promise.all(cities.map(city => loadTravelCity(city, fetchImpl)))
}
