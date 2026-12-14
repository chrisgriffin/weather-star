import { describe, expect, test, vi } from "vitest"

import { fakeNwsFetch } from "./fixtures"
import {
  extendedDays,
  loadForecast,
  loadTravel,
  type Period,
  TRAVEL_CITIES,
} from "./forecast"

const atlanta = { latitude: 33.749, longitude: -84.388 }

describe("loadForecast (#47)", () => {
  test("follows the point to its forecast periods, with the sky from each icon", async () => {
    const forecast = await loadForecast(atlanta, fakeNwsFetch())
    expect(forecast.place).toBe("Atlanta, GA")
    expect(forecast.periods).toHaveLength(8)
    expect(forecast.periods[0]).toEqual({
      name: "Today",
      startTime: "2026-12-12T06:00:00-05:00",
      isDaytime: true,
      temperature: 57,
      shortForecast: "Partly Sunny",
      detailedForecast: "Partly Sunny, with a high near 57.",
      sky: { condition: "partly-cloudy", night: false },
    })
    // "ovc/rain_showers,40" is two conditions; the more severe one wins.
    expect(forecast.periods[2].sky).toEqual({ condition: "rain", night: false })
  })

  test("with metric, asks for the forecast in SI so its words read in metric (#94)", async () => {
    const urls: string[] = []
    const fake = fakeNwsFetch()
    const spy = ((url: string) => {
      urls.push(url)
      return fake(url)
    }) as typeof fetch
    await loadForecast(atlanta, spy, "metric")
    expect(urls.filter(u => u.includes("/forecast"))).toEqual([
      expect.stringMatching(/\/forecast\?units=si$/),
    ])
    urls.length = 0
    await loadForecast(atlanta, spy)
    expect(urls.filter(u => u.includes("/forecast"))).toEqual([
      expect.not.stringContaining("units=si"),
    ])
  })

  test("a period in °C keeps its exact °F, so metric shows the service's own degree (#94)", async () => {
    const si = {
      properties: {
        periods: [
          {
            name: "Tonight",
            startTime: "2026-12-12T18:00:00-05:00",
            isDaytime: false,
            temperature: 0.3,
            temperatureUnit: "C",
            shortForecast: "Clear",
            detailedForecast: "Clear.",
          },
        ],
      },
    }
    const forecast = await loadForecast(
      atlanta,
      fakeNwsFetch({ forecast: new Response(JSON.stringify(si)) }),
      "metric",
    )
    expect(forecast.periods[0].temperature).toBeCloseTo(32.54, 10)
  })

  test("names each active alert once", async () => {
    const forecast = await loadForecast(atlanta, fakeNwsFetch())
    expect(forecast.alerts).toEqual(["Wind Chill Advisory"])
  })

  test("a failed alert request leaves the alerts out, not the forecast", async () => {
    const forecast = await loadForecast(
      atlanta,
      fakeNwsFetch({ alerts: new Response("down", { status: 503 }) }),
    )
    expect(forecast.alerts).toEqual([])
    expect(forecast.periods).toHaveLength(8)
  })

  test("a failed forecast fails with its status", async () => {
    await expect(
      loadForecast(
        atlanta,
        fakeNwsFetch({ forecast: new Response("down", { status: 500 }) }),
      ),
    ).rejects.toThrow("500")
  })
})

describe("extendedDays (#47)", () => {
  /** A period starting on December `day`, 2026 (the 12th is a Saturday). */
  const p = (
    name: string,
    isDaytime: boolean,
    temperature: number,
    day: number,
    hour = isDaytime ? 6 : 18,
  ): Period => ({
    name,
    startTime: `2026-12-${day}T${String(hour).padStart(2, "0")}:00:00-05:00`,
    isDaytime,
    temperature,
    shortForecast: name,
    detailedForecast: name,
    sky: null,
  })

  test("the three days after today, each with the night after it", () => {
    const days = extendedDays([
      p("Today", true, 57, 12),
      p("Tonight", false, 41, 12),
      p("Sunday", true, 60, 13),
      p("Sunday Night", false, 54, 13),
      p("Monday", true, 48, 14),
      p("Monday Night", false, 30, 14),
      p("Tuesday", true, 45, 15),
      p("Tuesday Night", false, 28, 15),
      p("Wednesday", true, 50, 16),
    ])
    expect(days.map(d => [d.name, d.low, d.high])).toEqual([
      ["SUN", 54, 60],
      ["MON", 30, 48],
      ["TUE", 28, 45],
    ])
  })

  test("a forecast that starts at night, and one that ends on a day", () => {
    const days = extendedDays([
      p("Tonight", false, 41, 12),
      p("Sunday", true, 60, 13),
      p("Sunday Night", false, 54, 13),
      p("Monday", true, 48, 14),
    ])
    expect(days.map(d => [d.name, d.low, d.high])).toEqual([
      ["SUN", 54, 60],
      ["MON", null, 48],
    ])
  })

  test("after midnight, today's daytime period is still skipped (#48)", () => {
    const days = extendedDays([
      p("Overnight", false, 38, 12, 2),
      p("Saturday", true, 57, 12),
      p("Saturday Night", false, 41, 12),
      p("Sunday", true, 60, 13),
      p("Sunday Night", false, 54, 13),
      p("Monday", true, 48, 14),
      p("Monday Night", false, 30, 14),
      p("Tuesday", true, 45, 15),
    ])
    expect(days.map(d => d.name)).toEqual(["SUN", "MON", "TUE"])
  })

  test("a holiday period is labelled with its weekday, not its name (#48)", () => {
    const days = extendedDays([
      p("Today", true, 50, 23),
      p("Tonight", false, 35, 23),
      p("Christmas Eve", true, 52, 24),
      p("Christmas Eve Night", false, 36, 24),
      p("Christmas Day", true, 49, 25),
      p("Christmas Night", false, 33, 25),
      p("Saturday", true, 47, 26),
    ])
    expect(days.map(d => d.name)).toEqual(["THU", "FRI", "SAT"])
  })
})

describe("loadTravel (#47)", () => {
  test("each city's day and night, with its icon", async () => {
    const cities = await loadTravel(TRAVEL_CITIES.slice(0, 2), fakeNwsFetch())
    expect(cities).toEqual([
      {
        name: "Atlanta",
        sky: { condition: "partly-cloudy", night: false },
        high: 57,
        low: 41,
      },
      {
        name: "Boston",
        sky: { condition: "partly-cloudy", night: false },
        high: 57,
        low: 41,
      },
    ])
  })

  test("a city whose forecast fails is left out, and all failing fails", async () => {
    const base = fakeNwsFetch()
    let calls = 0
    const flaky: typeof fetch = (input, init) =>
      String(input).endsWith("/forecast") && calls++ === 0
        ? Promise.resolve(new Response("down", { status: 500 }))
        : base(input, init)
    const cities = await loadTravel(TRAVEL_CITIES.slice(0, 2), flaky)
    expect(cities).toHaveLength(1)

    const down = vi.fn(async () => new Response("down", { status: 500 }))
    await expect(loadTravel(TRAVEL_CITIES.slice(0, 2), down)).rejects.toThrow(
      "No travel city",
    )
  })
})
