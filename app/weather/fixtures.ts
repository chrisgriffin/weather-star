/**
 * Canned api.weather.gov responses, in the shapes the service returns, so the
 * tests and stories run without the network. The values are made up.
 */
import type { CurrentConditions } from "./nws"

const API = "https://api.weather.gov"

const pointResponse = {
  properties: {
    observationStations: `${API}/gridpoints/FFC/51,87/stations`,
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

/** A fetch that answers the four NWS requests with the responses above. */
export function fakeNwsFetch(
  overrides: Partial<
    Record<"point" | "stations" | "observation" | "older", Response>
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
    return new Response("not found", { status: 404 })
  }
}
