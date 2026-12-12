/**
 * Canned api.weather.gov responses, in the shapes the service returns, so the
 * tests and stories run without the network. The values are made up.
 */
import type { CurrentConditions, LocalForecast, Sky } from "./nws"

const API = "https://api.weather.gov"

const pointResponse = {
  properties: {
    observationStations: `${API}/gridpoints/FFC/51,87/stations`,
    forecast: `${API}/gridpoints/FFC/51,87/forecast`,
    timeZone: "America/New_York",
    relativeLocation: { properties: { city: "Atlanta", state: "GA" } },
  },
}

export const stationsResponse = {
  features: [
    {
      properties: {
        stationIdentifier: "KATL",
        name: "Hartsfield - Jackson Atlanta International Airport",
      },
    },
  ],
}

export const observationResponse = {
  properties: {
    timestamp: "2026-12-12T15:52:00+00:00",
    textDescription: "Partly Cloudy",
    icon: `${API}/icons/land/day/sct?size=medium`,
    temperature: { unitCode: "wmoUnit:degC", value: 12.2 },
    dewpoint: { unitCode: "wmoUnit:degC", value: 1.1 },
    relativeHumidity: { unitCode: "wmoUnit:percent", value: 46.3 },
    windDirection: { unitCode: "wmoUnit:degree_(angle)", value: 290 },
    windSpeed: { unitCode: "wmoUnit:km_h-1", value: 14.8 },
    windGust: { unitCode: "wmoUnit:km_h-1", value: null },
    barometricPressure: { unitCode: "wmoUnit:Pa", value: 101930 },
    visibility: { unitCode: "wmoUnit:m", value: 16090 },
    heatIndex: { unitCode: "wmoUnit:degC", value: null },
    windChill: { unitCode: "wmoUnit:degC", value: 10.6 },
    cloudLayers: [
      { base: { unitCode: "wmoUnit:m", value: 1220 }, amount: "SCT" },
      { base: { unitCode: "wmoUnit:m", value: 2440 }, amount: "BKN" },
    ],
  },
}

/** The reading nearest to three hours before the latest: the pressure fell. */
const olderObservationsResponse = {
  features: [
    {
      properties: {
        barometricPressure: { unitCode: "wmoUnit:Pa", value: 102100 },
        timestamp: "2026-12-12T12:52:00+00:00",
      },
    },
  ],
}

const period = (
  name: string,
  startTime: string,
  isDaytime: boolean,
  temperature: number,
  icon: string,
  shortForecast: string,
  detailedForecast: string,
) => ({
  name,
  startTime,
  isDaytime,
  temperature,
  temperatureUnit: "F",
  icon: `${API}/icons/land/${isDaytime ? "day" : "night"}/${icon}?size=medium`,
  shortForecast,
  detailedForecast,
})

export const forecastResponse = {
  properties: {
    periods: [
      period(
        "Today",
        "2026-12-12T06:00:00-05:00",
        true,
        57,
        "bkn",
        "Partly Sunny",
        "Partly sunny, with a high near 57. Southeast wind 0 to 10 mph.",
      ),
      period(
        "Tonight",
        "2026-12-12T18:00:00-05:00",
        false,
        41,
        "bkn",
        "Mostly Cloudy",
        "Mostly cloudy, with a low around 41.",
      ),
      period(
        "Sunday",
        "2026-12-13T06:00:00-05:00",
        true,
        60,
        "ovc/rain_showers,40",
        "Cloudy then Chance Rain Showers",
        "A chance of rain showers after 1pm. Cloudy, with a high near 60.",
      ),
      period(
        "Sunday Night",
        "2026-12-13T18:00:00-05:00",
        false,
        54,
        "rain_showers,80/tsra,100",
        "Rain Showers",
        "Rain showers, with a low around 54.",
      ),
      period(
        "Monday",
        "2026-12-14T06:00:00-05:00",
        true,
        67,
        "tsra,100",
        "Showers And Thunderstorms",
        "Showers and thunderstorms, with a high near 67.",
      ),
      period(
        "Monday Night",
        "2026-12-14T18:00:00-05:00",
        false,
        38,
        "skc",
        "Clear",
        "Clear, with a low around 38.",
      ),
      period(
        "Tuesday",
        "2026-12-15T06:00:00-05:00",
        true,
        50,
        "skc",
        "Sunny",
        "Sunny, with a high near 50.",
      ),
    ],
  },
}

const alertsResponse = {
  features: [
    { properties: { event: "Wind Advisory" } },
    { properties: { event: "Wind Advisory" } },
  ],
}

/** The sky each period's icon above draws, in order. */
const SKIES: Sky[] = [
  { condition: "partly-cloudy", night: false },
  { condition: "partly-cloudy", night: true },
  { condition: "cloudy", night: false },
  { condition: "rain", night: true },
  { condition: "thunderstorm", night: false },
  { condition: "clear", night: true },
  { condition: "clear", night: false },
]

/** What `loadLocalForecast` makes of the responses above. */
export const localForecast: LocalForecast = {
  place: "Atlanta, GA",
  alerts: ["Wind Advisory"],
  periods: forecastResponse.properties.periods.map((p, i) => ({
    name: p.name,
    startTime: p.startTime,
    isDaytime: p.isDaytime,
    temperature: p.temperature,
    shortForecast: p.shortForecast,
    detailedForecast: p.detailedForecast,
    sky: SKIES[i],
  })),
}
/** What `loadCurrentConditions` makes of the responses above. */
export const currentConditions: CurrentConditions = {
  place: "Atlanta, GA",
  station: "Hartsfield - Jackson Atlanta International Airport",
  timeZone: "America/New_York",
  observedAt: "2026-12-12T15:52:00+00:00",
  description: "Partly Cloudy",
  temperature: 54,
  dewpoint: 34,
  humidity: 46,
  windDirection: "WNW",
  windSpeed: 9,
  windGust: null,
  pressure: 30.1,
  visibility: 10,
  ceiling: 8000,
  feelsLike: { label: "Wind Chill", value: 51 },
  sky: { condition: "partly-cloudy", night: false },
  pressureTrend: "falling",
}

/** A fetch that answers every NWS request with the responses above. */
export function fakeNwsFetch(
  overrides: Partial<
    Record<
      "point" | "stations" | "observation" | "older" | "forecast" | "alerts",
      Response
    >
  > = {},
): typeof fetch {
  return async input => {
    const url = String(input)
    const json = (body: unknown) =>
      new Response(JSON.stringify(body), {
        headers: { "Content-Type": "application/geo+json" },
      })
    if (url.includes("/points/")) return overrides.point ?? json(pointResponse)
    if (url.endsWith("/stations"))
      return overrides.stations ?? json(stationsResponse)
    if (url.includes("/observations/latest"))
      return overrides.observation ?? json(observationResponse)
    if (url.includes("/observations?"))
      return overrides.older ?? json(olderObservationsResponse)
    if (url.endsWith("/forecast"))
      return overrides.forecast ?? json(forecastResponse)
    if (url.includes("/alerts/active?"))
      return overrides.alerts ?? json(alertsResponse)
    return new Response("not found", { status: 404 })
  }
}
