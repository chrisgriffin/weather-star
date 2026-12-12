import { describe, expect, test, vi } from "vitest"

import {
  currentConditions,
  fakeNwsFetch,
  forecastResponse,
  localForecast,
  observationResponse,
  stationsResponse,
} from "./fixtures"
import {
  extendedDays,
  loadCurrentConditions,
  loadLocalForecast,
  loadTravelForecast,
  NwsError,
  TRAVEL_CITIES,
} from "./nws"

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

  test("missing readings stay null, and clear skies mean an unlimited ceiling", async () => {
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
      ceiling: "unlimited",
      feelsLike: null,
    })
  })

  test("a station with no cloud layers reports no ceiling, not an unlimited one (#44)", async () => {
    const noSky = {
      properties: { ...observationResponse.properties, cloudLayers: [] },
    }
    const result = await loadCurrentConditions(
      atlanta,
      fakeNwsFetch({ observation: new Response(JSON.stringify(noSky)) }),
    )
    expect(result.ceiling).toBeNull()
  })

  test("an offline nearest station falls through to the next (#44)", async () => {
    const two = {
      features: [
        { properties: { stationIdentifier: "KOFF", name: "Offline" } },
        ...stationsResponse.features,
      ],
    }
    const base = fakeNwsFetch({ stations: new Response(JSON.stringify(two)) })
    const fetchImpl: typeof fetch = (input, init) =>
      String(input).includes("/KOFF/")
        ? Promise.resolve(new Response("{}", { status: 404 }))
        : base(input, init)
    const result = await loadCurrentConditions(atlanta, fetchImpl)
    expect(result.station).toBe(stationsResponse.features[0].properties.name)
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

  const withObservation = (properties: Record<string, unknown>) =>
    loadCurrentConditions(
      atlanta,
      fakeNwsFetch({
        observation: new Response(
          JSON.stringify({
            properties: { ...observationResponse.properties, ...properties },
          }),
        ),
      }),
    )

  const icon = (path: string) =>
    `https://api.weather.gov/icons/land/${path}?size=medium`

  test.each([
    ["night/skc", { condition: "clear", night: true }],
    ["day/few", { condition: "clear", night: false }],
    ["day/bkn", { condition: "partly-cloudy", night: false }],
    ["night/ovc", { condition: "cloudy", night: true }],
    ["day/rain_showers,40", { condition: "rain", night: false }],
    ["day/rain_snow", { condition: "snow", night: false }],
    ["night/tsra_hi,20", { condition: "thunderstorm", night: true }],
    ["day/fog", { condition: "fog", night: false }],
  ])("the icon %s draws %o (#45)", async (path, sky) => {
    expect((await withObservation({ icon: icon(path) })).sky).toEqual(sky)
  })

  test("with no icon, the densest cloud layer gives the sky, and the local hour the night (#45)", async () => {
    const result = await withObservation({
      icon: null,
      // 04:52 UTC is 11:52 PM in Atlanta.
      timestamp: "2026-12-12T04:52:00+00:00",
      cloudLayers: [
        { base: { unitCode: "wmoUnit:m", value: 1220 }, amount: "FEW" },
        { base: { unitCode: "wmoUnit:m", value: 3000 }, amount: "OVC" },
      ],
    })
    expect(result.sky).toEqual({ condition: "cloudy", night: true })
  })

  test("with no icon and no cloud layers there is no sky to draw (#45)", async () => {
    expect((await withObservation({ icon: null, cloudLayers: [] })).sky).toBe(
      null,
    )
  })

  const withOlderPressure = (
    pa: number | null,
    timestamp = "2026-12-12T12:52:00+00:00",
  ) =>
    loadCurrentConditions(
      atlanta,
      fakeNwsFetch({
        older: new Response(
          JSON.stringify({
            features: [
              {
                properties: {
                  barometricPressure: { unitCode: "wmoUnit:Pa", value: pa },
                  timestamp,
                },
              },
            ],
          }),
        ),
      }),
    )

  test("asks for a reading in the hour before three hours ago (#45)", async () => {
    const fetchSpy = vi.fn(fakeNwsFetch())
    await loadCurrentConditions(atlanta, fetchSpy)
    expect(fetchSpy.mock.calls.map(([url]) => String(url))).toContain(
      "https://api.weather.gov/stations/KATL/observations?start=2026-12-12T11:52:00.000Z&end=2026-12-12T12:52:00.000Z&limit=1",
    )
  })

  test.each([
    [101700, "rising"],
    [101950, "steady"],
    [102100, "falling"],
    [null, null],
  ])("an older pressure of %s Pa reads as %s (#45)", async (pa, trend) => {
    expect((await withOlderPressure(pa)).pressureTrend).toBe(trend)
  })

  // The latest reads 30.10 inHg (101930 Pa); these older ones read 30.08,
  // 30.07, 30.12 and 30.13 once rounded, as the screen shows them.
  test.each([
    [101860, "steady"],
    [101830, "rising"],
    [102000, "steady"],
    [102030, "falling"],
  ])(
    "a move of exactly 0.02 inHg is steady; more is a trend: %s Pa reads as %s (#45)",
    async (pa, trend) => {
      expect((await withOlderPressure(pa)).pressureTrend).toBe(trend)
    },
  )

  test.each([
    ["2026-12-11T09:52:00+00:00", "a day older"],
    ["2026-12-12T11:51:00+00:00", "a minute before the window"],
    ["2026-12-12T15:00:00+00:00", "newer than the window"],
    ["", "no timestamp"],
  ])(
    "an older reading at %s (%s) leaves the trend out (#45)",
    async timestamp => {
      expect(
        (await withOlderPressure(101700, timestamp)).pressureTrend,
      ).toBeNull()
    },
  )

  test("a reading at the start of the window still counts (#45)", async () => {
    expect(
      (await withOlderPressure(101700, "2026-12-12T11:52:00+00:00"))
        .pressureTrend,
    ).toBe("rising")
  })

  test("a failed older reading leaves the trend out, not the conditions (#45)", async () => {
    const result = await loadCurrentConditions(
      atlanta,
      fakeNwsFetch({ older: new Response("down", { status: 503 }) }),
    )
    expect(result.pressureTrend).toBeNull()
    expect(result.temperature).toBe(currentConditions.temperature)
  })
})

const json = (body: unknown) => Response.json(body)

describe("loadLocalForecast", () => {
  test("reads the point's forecast periods and its active alerts, each event once (#47)", async () => {
    const fetchSpy = vi.fn(fakeNwsFetch())
    await expect(loadLocalForecast(atlanta, fetchSpy)).resolves.toEqual(
      localForecast,
    )
    const urls = fetchSpy.mock.calls.map(([url]) => String(url))
    expect(urls).toContain(
      "https://api.weather.gov/alerts/active?point=33.7490,-84.3880",
    )
    expect(urls).toContain(
      "https://api.weather.gov/gridpoints/FFC/51,87/forecast",
    )
  })

  test("a failed alert request leaves the forecast without alerts", async () => {
    const fetchImpl = fakeNwsFetch({
      alerts: new Response("", { status: 500 }),
    })
    const forecast = await loadLocalForecast(atlanta, fetchImpl)
    expect(forecast.alerts).toEqual([])
    expect(forecast.periods).toHaveLength(7)
  })

  test("a failed forecast fails with its status", async () => {
    const fetchImpl = fakeNwsFetch({
      forecast: new Response("", { status: 503 }),
    })
    await expect(loadLocalForecast(atlanta, fetchImpl)).rejects.toThrow("503")
  })

  test("a Celsius period is turned into Fahrenheit", async () => {
    const [first] = forecastResponse.properties.periods
    const fetchImpl = fakeNwsFetch({
      forecast: json({
        properties: {
          periods: [{ ...first, temperature: 10, temperatureUnit: "C" }],
        },
      }),
    })
    const { periods } = await loadLocalForecast(atlanta, fetchImpl)
    expect(periods[0].temperature).toBe(50)
  })
})

describe("extendedDays", () => {
  test("is the three days after today, each with the night before's low", () => {
    expect(extendedDays(localForecast.periods)).toEqual([
      {
        day: "SUN",
        shortForecast: "Cloudy then Chance Rain Showers",
        sky: { condition: "cloudy", night: false },
        low: 41,
        high: 60,
      },
      {
        day: "MON",
        shortForecast: "Showers And Thunderstorms",
        sky: { condition: "thunderstorm", night: false },
        low: 54,
        high: 67,
      },
      {
        day: "TUE",
        shortForecast: "Sunny",
        sky: { condition: "clear", night: false },
        low: 38,
        high: 50,
      },
    ])
  })

  test("starting at night, tomorrow is the first day", () => {
    const [first, ...rest] = extendedDays(localForecast.periods.slice(1))
    expect(first).toMatchObject({ day: "SUN", low: 41, high: 60 })
    expect(rest).toHaveLength(2)
  })

  test("a day with no night before it has no low", () => {
    const [today, , sunday] = localForecast.periods
    expect(extendedDays([today, sunday])).toEqual([
      expect.objectContaining({ day: "SUN", low: null, high: 60 }),
    ])
  })
})

describe("loadTravelForecast", () => {
  test("gives each city an icon, the next night's low and the next day's high", async () => {
    const cities = await loadTravelForecast(fakeNwsFetch())
    expect(cities).toHaveLength(TRAVEL_CITIES.length)
    expect(cities[0]).toEqual({
      name: "New York",
      sky: { condition: "partly-cloudy", night: false },
      low: 41,
      high: 57,
    })
  })

  test("a city whose forecast fails comes back empty and the rest still load", async () => {
    const ok = fakeNwsFetch()
    const fetchImpl: typeof fetch = async (input, init) =>
      String(input).includes("/points/40.7128,-74.0060")
        ? new Response("", { status: 500 })
        : ok(input, init)
    const [newYork, boston] = await loadTravelForecast(fetchImpl)
    expect(newYork).toEqual({
      name: "New York",
      sky: null,
      low: null,
      high: null,
    })
    expect(boston).toMatchObject({ name: "Boston", low: 41, high: 57 })
  })
})
