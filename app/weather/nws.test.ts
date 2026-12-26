import { describe, expect, test, vi } from "vitest"

import {
  currentConditions,
  fakeNwsFetch,
  observationResponse,
  stationsResponse,
} from "./fixtures"
import { loadCurrentConditions, loadPoint, NwsError } from "./nws"

const atlanta = { latitude: 33.749, longitude: -84.388 }

describe("loadCurrentConditions", () => {
  /** An observation like the recorded one, but with no temperature. */
  const noTemperature = {
    properties: {
      ...observationResponse.properties,
      temperature: { unitCode: "wmoUnit:degC", value: null },
    },
  }

  /**
   * The recorded service, with `stations` as the nearest stations, where each
   * observation whose URL `silent` matches has no temperature.
   */
  const silentStations = (
    stations: unknown,
    silent: (url: string) => boolean,
  ): typeof fetch => {
    const base = fakeNwsFetch({
      stations: new Response(JSON.stringify(stations)),
    })
    return (input, init) =>
      silent(String(input))
        ? Promise.resolve(new Response(JSON.stringify(noTemperature)))
        : base(input, init)
  }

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

  test("a nearest station with no temperature falls through to the next that has one (#74)", async () => {
    const two = {
      features: [
        { properties: { stationIdentifier: "KNUL", name: "No temperature" } },
        ...stationsResponse.features,
      ],
    }
    const fetchImpl = silentStations(two, url =>
      url.includes("/KNUL/observations/latest"),
    )
    const result = await loadCurrentConditions(atlanta, fetchImpl)
    expect(result.station).toBe(stationsResponse.features[0].properties.name)
    expect(result.temperature).not.toBeNull()
  })

  test("the fifth nearest station is tried when the four nearer have no temperature (#76)", async () => {
    const ids = ["KNA1", "KNA2", "KNA3", "KNA4"]
    const five = {
      features: [
        ...ids.map(id => ({
          properties: { stationIdentifier: id, name: `Silent ${id}` },
        })),
        ...stationsResponse.features,
      ],
    }
    const fetchImpl = silentStations(five, url =>
      ids.some(id => url.includes(`/${id}/observations/latest`)),
    )
    const result = await loadCurrentConditions(atlanta, fetchImpl)
    expect(result.station).toBe(stationsResponse.features[0].properties.name)
    expect(result.temperature).not.toBeNull()
  })

  test("when no station tried has a temperature, the nearest's reading stands (#74)", async () => {
    const two = {
      features: [
        { properties: { stationIdentifier: "KNUL", name: "No temperature" } },
        { properties: { stationIdentifier: "KNIL", name: "None either" } },
      ],
    }
    const fetchImpl = silentStations(two, url =>
      url.includes("/observations/latest"),
    )
    const result = await loadCurrentConditions(atlanta, fetchImpl)
    expect(result.station).toBe("No temperature")
    expect(result.temperature).toBeNull()
  })

  test.each([
    ["has a temperature", 20],
    ["has no temperature", null],
  ])(
    "a nearest station whose reading throws while building it falls through to the next (%s)",
    async (_, celsius) => {
      const two = {
        features: [
          { properties: { stationIdentifier: "KBAD", name: "Bad timestamp" } },
          ...stationsResponse.features,
        ],
      }
      const badTimestamp = {
        properties: {
          ...observationResponse.properties,
          timestamp: "garbage",
          temperature: { unitCode: "wmoUnit:degC", value: celsius },
        },
      }
      const base = fakeNwsFetch({ stations: new Response(JSON.stringify(two)) })
      const fetchImpl: typeof fetch = (input, init) =>
        String(input).includes("/KBAD/observations/latest")
          ? Promise.resolve(new Response(JSON.stringify(badTimestamp)))
          : base(input, init)
      const result = await loadCurrentConditions(atlanta, fetchImpl)
      expect(result.station).toBe(stationsResponse.features[0].properties.name)
    },
  )

  test("when no station has a temperature and the nearest's reading throws, the next one's stands", async () => {
    const two = {
      features: [
        { properties: { stationIdentifier: "KBAD", name: "Bad timestamp" } },
        { properties: { stationIdentifier: "KNIL", name: "None either" } },
      ],
    }
    const noTemperature = (timestamp: string) => ({
      properties: {
        ...observationResponse.properties,
        timestamp,
        temperature: { unitCode: "wmoUnit:degC", value: null },
      },
    })
    const base = fakeNwsFetch({ stations: new Response(JSON.stringify(two)) })
    const fetchImpl: typeof fetch = (input, init) => {
      const url = String(input)
      if (url.includes("/KBAD/observations/latest"))
        return Promise.resolve(
          new Response(JSON.stringify(noTemperature("garbage"))),
        )
      if (url.includes("/observations/latest"))
        return Promise.resolve(
          new Response(
            JSON.stringify(
              noTemperature(observationResponse.properties.timestamp),
            ),
          ),
        )
      return base(input, init)
    }
    const result = await loadCurrentConditions(atlanta, fetchImpl)
    expect(result.station).toBe("None either")
  })

  test("the sky comes from the nearest station that reports one when the one with the temperature does not (#82)", async () => {
    const two = {
      features: [
        {
          properties: {
            stationIdentifier: "KSKY",
            name: "Sky, no temperature",
          },
        },
        {
          properties: {
            stationIdentifier: "KTMP",
            name: "Temperature, no sky",
          },
        },
      ],
    }
    const skyOnly = {
      properties: {
        ...observationResponse.properties,
        textDescription: "Clear",
        icon: "https://api.weather.gov/icons/land/day/skc?size=medium",
        cloudLayers: [
          { base: { unitCode: "wmoUnit:m", value: null }, amount: "CLR" },
        ],
        temperature: { unitCode: "wmoUnit:degC", value: null },
      },
    }
    const temperatureOnly = {
      properties: {
        ...observationResponse.properties,
        textDescription: "",
        icon: null,
        cloudLayers: [],
        temperature: { unitCode: "wmoUnit:degC", value: 20 },
      },
    }
    const base = fakeNwsFetch({ stations: new Response(JSON.stringify(two)) })
    const fetchImpl: typeof fetch = (input, init) => {
      const url = String(input)
      if (url.includes("/KSKY/observations/latest"))
        return Promise.resolve(new Response(JSON.stringify(skyOnly)))
      if (url.includes("/KTMP/observations/latest"))
        return Promise.resolve(new Response(JSON.stringify(temperatureOnly)))
      return base(input, init)
    }
    const result = await loadCurrentConditions(atlanta, fetchImpl)
    expect(result).toMatchObject({
      station: "Temperature, no sky",
      temperature: 68,
      description: "Clear",
      ceiling: "unlimited",
      sky: { condition: "clear" },
    })
  })

  test("what the decoded reading leaves out is read from its METAR (#82)", async () => {
    const decodedWithGaps = {
      properties: {
        ...observationResponse.properties,
        textDescription: "",
        icon: null,
        cloudLayers: [],
        temperature: { unitCode: "wmoUnit:degC", value: null },
        dewpoint: { unitCode: "wmoUnit:degC", value: null },
        rawMessage:
          "KATL 132252Z 08010G16KT 9SM OVC007 12/10 A3008 RMK AO2 SLP186 T01170089",
      },
    }
    const result = await loadCurrentConditions(
      atlanta,
      fakeNwsFetch({
        observation: new Response(JSON.stringify(decodedWithGaps)),
      }),
    )
    // T01170089: 11.7°C and 8.9°C, exact; OVC007 is 700 feet.
    expect(result).toMatchObject({
      temperature: (11.7 * 9) / 5 + 32,
      dewpoint: (8.9 * 9) / 5 + 32,
      ceiling: expect.closeTo(700, 6) as number,
      sky: { condition: "cloudy" },
    })
  })

  test("the weather a METAR names outranks its cloud cover, and a decoded icon outranks both (#82)", async () => {
    const raining = (icon: string | null) => ({
      properties: {
        ...observationResponse.properties,
        icon,
        cloudLayers: [],
        rawMessage: "KATL 132252Z 08010KT 5SM -RA BR SCT020 12/10 A3008",
      },
    })
    const load = (icon: string | null) =>
      loadCurrentConditions(
        atlanta,
        fakeNwsFetch({
          observation: new Response(JSON.stringify(raining(icon))),
        }),
      )
    expect((await load(null)).sky?.condition).toBe("rain")
    expect(
      (await load("https://api.weather.gov/icons/land/day/tsra?size=medium"))
        .sky?.condition,
    ).toBe("thunderstorm")
  })

  test("the service's own presentWeather is never taken for the METAR's weather (#84)", async () => {
    // Los Angeles downtown: no METAR, no icon, no cloud layers, and the
    // service's own empty presentWeather list.
    const noSky = {
      properties: {
        ...observationResponse.properties,
        icon: null,
        cloudLayers: [],
        rawMessage: "",
        presentWeather: [],
      },
    }
    const result = await loadCurrentConditions(
      atlanta,
      fakeNwsFetch({ observation: new Response(JSON.stringify(noSky)) }),
    )
    expect(result.sky).toBeNull()
  })

  test("a station with both a temperature and a sky keeps its own sky (#82)", async () => {
    const result = await loadCurrentConditions(atlanta, fakeNwsFetch())
    expect(result.station).toBe(stationsResponse.features[0].properties.name)
    expect(result.sky).not.toBeNull()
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

describe("loadPoint", () => {
  const point = () => new Response(JSON.stringify({ properties: {} }))

  test("a point asked for twice is fetched once (#170)", async () => {
    const fetchImpl = vi.fn(() => Promise.resolve(point()))
    await Promise.all([
      loadPoint(atlanta, fetchImpl),
      loadPoint(atlanta, fetchImpl),
    ])
    await loadPoint(atlanta, fetchImpl)
    expect(fetchImpl).toHaveBeenCalledTimes(1)
  })

  test("a point that failed is asked for again (#170)", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(new Response("", { status: 500 }))
      .mockImplementation(() => Promise.resolve(point()))
    await expect(loadPoint(atlanta, fetchImpl)).rejects.toThrow(NwsError)
    await loadPoint(atlanta, fetchImpl)
    expect(fetchImpl).toHaveBeenCalledTimes(2)
  })

  test("a point request that hangs is asked for again (#170)", async () => {
    vi.useFakeTimers()
    try {
      const fetchImpl = vi
        .fn()
        .mockReturnValueOnce(new Promise<Response>(() => undefined))
        .mockImplementation(() => Promise.resolve(point()))
      const hung = loadPoint(atlanta, fetchImpl)
      // Asked again while it may still answer: shared.
      expect(loadPoint(atlanta, fetchImpl)).toBe(hung)
      expect(fetchImpl).toHaveBeenCalledTimes(1)
      // Still unanswered after the wait: a fresh request, which then sticks.
      vi.advanceTimersByTime(10_000)
      await loadPoint(atlanta, fetchImpl)
      await loadPoint(atlanta, fetchImpl)
      vi.advanceTimersByTime(60_000)
      await loadPoint(atlanta, fetchImpl)
      expect(fetchImpl).toHaveBeenCalledTimes(2)
    } finally {
      vi.useRealTimers()
    }
  })

  test("a hung request that fails late keeps its successor (#170)", async () => {
    vi.useFakeTimers()
    try {
      let fail: (reason: Error) => void = () => undefined
      const fetchImpl = vi
        .fn()
        .mockReturnValueOnce(
          new Promise<Response>((_, reject) => {
            fail = reject
          }),
        )
        .mockImplementation(() => Promise.resolve(point()))
      const hung = loadPoint(atlanta, fetchImpl)
      vi.advanceTimersByTime(10_000)
      await loadPoint(atlanta, fetchImpl)
      fail(new Error("network"))
      await expect(hung).rejects.toThrow("network")
      await loadPoint(atlanta, fetchImpl)
      expect(fetchImpl).toHaveBeenCalledTimes(2)
    } finally {
      vi.useRealTimers()
    }
  })
})
