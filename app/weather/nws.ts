/**
 * The National Weather Service's public API (api.weather.gov): free, keyless
 * and CORS-enabled, so the browser calls it directly. A location becomes a
 * forecast point, the point names its nearest observation stations, and the
 * first station's latest observation is the current conditions.
 */
import type { Condition } from "../../components/condition-icon"
import type { Location } from "./location"
import { parseMetar } from "./metar"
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

export const API = "https://api.weather.gov"

export type Fetch = typeof fetch

/** How many of the nearest stations to try before giving up. */
const STATIONS_TRIED = 5

/** The pressure trend compares the latest reading with one this much older. */
const TREND_HOURS = 3

/** The older reading counts only if it is at most this much earlier still. */
const TREND_WINDOW_HOURS = 1

/** A change of this many hundredths of an inHg or less is steady. */
const TREND_THRESHOLD_HUNDREDTHS = 2

/** What the Current Conditions screen shows, in US units, unrounded (#94). */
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
  sky: { condition: Condition; night: boolean } | null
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

export interface PointResponse {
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
    /** The METAR the service decoded, when the station sends one. */
    rawMessage?: string | null
  }
}

interface ObservationsResponse {
  features: {
    properties: { barometricPressure?: Quantity; timestamp?: string }
  }[]
}

export async function getJson<T>(url: string, fetchImpl: Fetch): Promise<T> {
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

/**
 * The sky an NWS icon URL draws: ".../land/day/ovc/rain_showers,40" is two
 * conditions, and the more severe one (earlier in the list above) wins.
 */
export function skyFromIcon(
  url: string | null | undefined,
): CurrentConditions["sky"] {
  const parts = url?.split("?")[0].split("/") ?? []
  const at = parts.findIndex(p => p === "day" || p === "night")
  if (at < 0) return null
  const ranks = parts
    .slice(at + 1)
    .map(part => part.split(",")[0])
    .map(code => ICON_CONDITIONS.findIndex(([pattern]) => pattern.test(code)))
    .filter(rank => rank >= 0)
  if (!ranks.length) return null
  return {
    condition: ICON_CONDITIONS[Math.min(...ranks)][1],
    night: parts[at] === "night",
  }
}

function skyOf(
  o: Observation,
  timeZone: string | null,
): CurrentConditions["sky"] {
  const fromIcon = skyFromIcon(o.icon)
  if (fromIcon) return fromIcon
  // An hourly report often has no icon; the weather its METAR names, else
  // its cloud layers, still tell the sky (#82).
  const densest = (o.cloudLayers ?? [])
    .map(l => l.amount ?? "")
    .sort((a, b) => COVER.indexOf(b) - COVER.indexOf(a))[0]
  const condition = o.metarWeather ?? (densest && LAYER_CONDITIONS[densest])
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
    // Compare whole hundredths, as each is shown, not floats.
    const change = Math.round(now * 100) - Math.round(then * 100)
    if (change > TREND_THRESHOLD_HUNDREDTHS) return "rising"
    if (change < -TREND_THRESHOLD_HUNDREDTHS) return "falling"
    return "steady"
  } catch {
    // The trend is a nicety; the conditions stand without it.
    return null
  }
}

/**
 * How long a point still being fetched is shared. A request that has not
 * answered by then may have hung (a dropped connection never settles), so
 * the next ask sends a fresh one instead of waiting on it.
 */
const POINT_PENDING_MS = 10_000

interface AskedPoint {
  point: Promise<PointResponse>
  askedAt: number
  answered: boolean
}

/**
 * Points asked for, by the fetch that asked. A point never changes, and the
 * conditions, the forecast and the radar's cities all start from the same
 * one, so it is fetched once and shared; one that fails, or has not answered
 * within `POINT_PENDING_MS`, is asked again.
 */
const points = new WeakMap<Fetch, Map<string, AskedPoint>>()

/** The forecast point: its stations, its forecast, its place and time zone. */
export function loadPoint(
  { latitude, longitude }: Location,
  fetchImpl: Fetch = fetch,
): Promise<PointResponse> {
  // The API redirects a point with more than four decimals, so send four.
  const url = `${API}/points/${latitude.toFixed(4)},${longitude.toFixed(4)}`
  const asked = points.get(fetchImpl) ?? new Map<string, AskedPoint>()
  points.set(fetchImpl, asked)
  const known = asked.get(url)
  if (
    known &&
    (known.answered || Date.now() - known.askedAt < POINT_PENDING_MS)
  )
    return known.point
  const point = getJson<PointResponse>(url, fetchImpl)
  const entry: AskedPoint = { point, askedAt: Date.now(), answered: false }
  asked.set(url, entry)
  // A late answer to a request already replaced never touches its successor.
  point.then(
    () => {
      entry.answered = true
    },
    () => {
      if (asked.get(url) === entry) asked.delete(url)
    },
  )
  return point
}

/** "Atlanta, GA", or null when the point names no nearby place. */
export function placeOf(point: PointResponse): string | null {
  const near = point.properties.relativeLocation?.properties
  return [near?.city, near?.state].filter(Boolean).join(", ") || null
}

/** The point, its nearest station and that station's latest observation. */
export async function loadCurrentConditions(
  { latitude, longitude }: Location,
  fetchImpl: Fetch = fetch,
): Promise<CurrentConditions> {
  const point = await loadPoint({ latitude, longitude }, fetchImpl)
  const stations = await getJson<StationsResponse>(
    point.properties.observationStations,
    fetchImpl,
  )
  const nearest = stations.features.slice(0, STATIONS_TRIED)
  if (!nearest.length)
    throw new NwsError("No observation station near this point")
  // A station can be offline, post a reading with no temperature, or post
  // one with no sky; a nearby one usually has what it lacks (#44, #74, #82).
  // The reading is the nearest with a temperature (else the nearest that
  // answered), its sky the nearest that reports one. A reading that throws
  // while it is built counts as no answer.
  let failure: unknown
  const answered: CurrentConditions[] = []
  for (const { properties: station } of nearest) {
    try {
      const { properties: o } = await getJson<ObservationResponse>(
        `${API}/stations/${station.stationIdentifier}/observations/latest`,
        fetchImpl,
      )
      answered.push(await withTrend(point, station, withMetar(o), fetchImpl))
    } catch (error) {
      failure = error
      continue
    }
    if (
      answered.some(c => c.temperature !== null) &&
      answered.some(c => c.sky !== null)
    )
      break
  }
  const reading = answered.find(c => c.temperature !== null) ?? answered[0]
  if (!reading) throw failure
  const sky = reading.sky ? reading : answered.find(c => c.sky !== null)
  const { description, ceiling } = sky ?? reading
  return {
    ...reading,
    description,
    ceiling,
    sky: sky?.sky ?? null,
  }
}

type Station = StationsResponse["features"][number]["properties"]

/**
 * An observation, with the weather its METAR names. Not `presentWeather`:
 * the service's own observation has a field of that name, a list (#84).
 */
type Observation = ObservationResponse["properties"] & {
  metarWeather?: Condition | null
}

/**
 * The observation with what its decoded fields left out read from the raw
 * METAR: the service often drops the temperature or the cloud layers while
 * the report still has them (#82).
 */
function withMetar(o: ObservationResponse["properties"]): Observation {
  if (!o.rawMessage) return o
  const metar = parseMetar(o.rawMessage)
  const celsius = (value: number | null) => ({
    unitCode: "wmoUnit:degC",
    value,
  })
  return {
    ...o,
    temperature:
      toFahrenheit(o.temperature) === null
        ? celsius(metar.temperature)
        : o.temperature,
    dewpoint:
      toFahrenheit(o.dewpoint) === null ? celsius(metar.dewpoint) : o.dewpoint,
    cloudLayers: o.cloudLayers?.length ? o.cloudLayers : metar.cloudLayers,
    metarWeather: metar.weather,
  }
}

async function withTrend(
  point: PointResponse,
  station: Station,
  o: Observation,
  fetchImpl: Fetch,
): Promise<CurrentConditions> {
  const trend = await pressureTrendOf(station.stationIdentifier, o, fetchImpl)
  return { ...toConditions(point, station, o), pressureTrend: trend }
}

function toConditions(
  point: PointResponse,
  station: Station,
  o: Observation,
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
