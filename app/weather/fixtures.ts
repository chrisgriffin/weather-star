/**
 * Canned api.weather.gov responses, in the shapes the service returns, so the
 * tests and stories run without the network. The values are made up.
 */
import type { CurrentConditions } from "./nws"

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

/** What `loadCurrentConditions` makes of the responses above. */
export const currentConditions: CurrentConditions = {
  place: "Atlanta, GA",
  station: "Hartsfield - Jackson Atlanta International Airport",
  timeZone: "America/New_York",
  observedAt: "2026-12-12T15:52:00+00:00",
  description: "Partly Cloudy",
  // The observation's SI readings in US units, exact: the screens round (#94).
  temperature: (12.2 * 9) / 5 + 32,
  dewpoint: (1.1 * 9) / 5 + 32,
  humidity: 46,
  windDirection: "WNW",
  windSpeed: 14.8 * 0.621371,
  windGust: null,
  pressure: 101930 / 3386.389,
  visibility: 16090 / 1609.344,
  ceiling: 2440 / 0.3048,
  feelsLike: { label: "Wind Chill", value: (10.6 * 9) / 5 + 32 },
  sky: { condition: "partly-cloudy", night: false },
  pressureTrend: "falling",
}

/** A period on December `day`, 2026: the forecast starts Saturday the 12th. */
const period = (
  name: string,
  day: number,
  isDaytime: boolean,
  temperature: number,
  shortForecast: string,
  icon: string,
) => ({
  name,
  startTime: `2026-12-${day}T${isDaytime ? "06" : "18"}:00:00-05:00`,
  isDaytime,
  temperature,
  temperatureUnit: "F",
  shortForecast,
  detailedForecast: `${shortForecast}, with a ${isDaytime ? "high" : "low"} near ${temperature}.`,
  icon: `${API}/icons/land/${isDaytime ? "day" : "night"}/${icon}?size=medium`,
})

const forecastResponse = {
  properties: {
    periods: [
      period("Today", 12, true, 57, "Partly Sunny", "bkn"),
      period("Tonight", 12, false, 41, "Mostly Cloudy", "bkn"),
      period(
        "Sunday",
        13,
        true,
        60,
        "Chance Rain Showers",
        "ovc/rain_showers,40",
      ),
      period("Sunday Night", 13, false, 54, "Rain Showers", "rain_showers,80"),
      period("Monday", 14, true, 48, "Sunny", "skc"),
      period("Monday Night", 14, false, 30, "Clear", "skc"),
      period("Tuesday", 15, true, 45, "Snow Likely", "snow,60"),
      period("Tuesday Night", 15, false, 28, "Snow", "snow"),
    ],
  },
}

const alertsResponse = {
  features: [
    { properties: { event: "Wind Chill Advisory" } },
    { properties: { event: "Wind Chill Advisory" } },
  ],
}

/** A fetch that answers every NWS request the app makes with the responses above. */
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
    // The metric forecast is the same periods, in SI (#94).
    if (/\/forecast(\?units=si)?$/.test(url))
      return overrides.forecast ?? json(forecastResponse)
    if (url.includes("/alerts/active"))
      return overrides.alerts ?? json(alertsResponse)
    if (url.includes("/observations?"))
      return overrides.older ?? json(olderObservationsResponse)
    return new Response("not found", { status: 404 })
  }
}
