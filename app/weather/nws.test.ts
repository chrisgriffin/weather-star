import { describe, expect, test, vi } from "vitest"

import {
  currentConditions,
  fakeNwsFetch,
  observationResponse,
  stationsResponse,
} from "./fixtures"
import { loadCurrentConditions, NwsError } from "./nws"

const atlanta = { latitude: 33.749, longitude: -84.388 }

describe("loadCurrentConditions", () => {
  test("follows point, stations and latest observation into US units", async () => {
    await expect(
      loadCurrentConditions(atlanta, fakeNwsFetch()),
    ).resolves.toEqual(currentConditions)
  })

  test("asks for the point at four decimals, as GeoJSON", async () => {
    const fetchSpy = vi.fn(fakeNwsFetch())
    await loadCurrentConditions(
      { latitude: 33.74901234, longitude: -84.38798765 },
      fetchSpy,
    )
    const [url, init] = fetchSpy.mock.calls[0]
    expect(url).toBe("https://api.weather.gov/points/33.7490,-84.3880")
    expect(init?.headers).toEqual({ Accept: "application/geo+json" })
    expect(fetchSpy.mock.calls[2][0]).toBe(
      "https://api.weather.gov/stations/KATL/observations/latest",
    )
  })

  test("a point outside the service's area fails with its status", async () => {
    const fetchImpl = fakeNwsFetch({
      point: new Response("{}", { status: 404 }),
    })
    const error = await loadCurrentConditions(atlanta, fetchImpl).catch(
      (e: unknown) => e,
    )
    expect(error).toBeInstanceOf(NwsError)
    expect(error).toMatchObject({ status: 404 })
  })

  test("a point with no stations fails rather than inventing one", async () => {
    const fetchImpl = fakeNwsFetch({
      stations: new Response(JSON.stringify({ features: [] })),
    })
    await expect(loadCurrentConditions(atlanta, fetchImpl)).rejects.toThrow(
      "No observation station",
    )
  })

  test("missing readings stay null, and clear skies mean no ceiling", async () => {
    const sparse = {
      properties: {
        ...observationResponse.properties,
        textDescription: "",
        temperature: { unitCode: "wmoUnit:degC", value: null },
        windChill: { unitCode: "wmoUnit:degC", value: null },
        cloudLayers: [
          { base: { unitCode: "wmoUnit:m", value: null }, amount: "CLR" },
        ],
      },
    }
    const result = await loadCurrentConditions(
      atlanta,
      fakeNwsFetch({ observation: new Response(JSON.stringify(sparse)) }),
    )
    expect(result).toMatchObject({
      description: null,
      temperature: null,
      ceiling: null,
      feelsLike: null,
    })
  })

  test("the heat index wins over the wind chill, and the station names an unknown place", async () => {
    const hot = {
      properties: {
        ...observationResponse.properties,
        heatIndex: { unitCode: "wmoUnit:degC", value: 35 },
      },
    }
    const noPlace = {
      properties: {
        observationStations:
          "https://api.weather.gov/gridpoints/FFC/51,87/stations",
      },
    }
    const result = await loadCurrentConditions(
      atlanta,
      fakeNwsFetch({
        point: new Response(JSON.stringify(noPlace)),
        observation: new Response(JSON.stringify(hot)),
      }),
    )
    expect(result.feelsLike).toEqual({ label: "Heat Index", value: 95 })
    expect(result.place).toBe(stationsResponse.features[0].properties.name)
    expect(result.timeZone).toBeNull()
  })
})
