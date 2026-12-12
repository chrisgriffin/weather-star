/**
 * The National Weather Service's public API (api.weather.gov): free, keyless
 * and CORS-enabled, so the browser calls it directly. A location becomes a
 * forecast point, the point names its nearest observation stations, and the
 * first station's latest observation is the current conditions.
 */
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
  /** Feet to the lowest broken or overcast layer; null when unlimited. */
  ceiling: number | null
  /** The heat index or the wind chill, whichever the station reports. */
  feelsLike: { label: "Heat Index" | "Wind Chill"; value: number } | null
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
  }
}

async function getJson<T>(url: string, fetchImpl: Fetch): Promise<T> {
  const response = await fetchImpl(url, {
    headers: { Accept: "application/geo+json" },
  })
  if (!response.ok)
    throw new NwsError(
      `The weather service answered ${response.status} for ${url}`,
      response.status,
    )
  return (await response.json()) as T
}

/** Feet to the lowest broken, overcast or obscured layer, or null. */
function ceilingOf(layers: CloudLayer[] | null | undefined): number | null {
  const bases = (layers ?? [])
    .filter(l => ["BKN", "OVC", "VV"].includes(l.amount ?? ""))
    .map(l => toFeet(l.base))
    .filter((f): f is number => f !== null)
  return bases.length ? Math.min(...bases) : null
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

/** The point, its nearest station and that station's latest observation. */
export async function loadCurrentConditions(
  { latitude, longitude }: Location,
  fetchImpl: Fetch = fetch,
): Promise<CurrentConditions> {
  // The API redirects a point with more than four decimals, so send four.
  const point = await getJson<PointResponse>(
    `${API}/points/${latitude.toFixed(4)},${longitude.toFixed(4)}`,
    fetchImpl,
  )
  const stations = await getJson<StationsResponse>(
    point.properties.observationStations,
    fetchImpl,
  )
  const station = stations.features[0]?.properties
  if (!station) throw new NwsError("No observation station near this point")
  const { properties: o } = await getJson<ObservationResponse>(
    `${API}/stations/${station.stationIdentifier}/observations/latest`,
    fetchImpl,
  )
  const near = point.properties.relativeLocation?.properties
  return {
    place: [near?.city, near?.state].filter(Boolean).join(", ") || station.name,
    station: station.name,
    timeZone: point.properties.timeZone ?? null,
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
  }
}
