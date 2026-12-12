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
      isDaytime: true,
      temperature: 57,
      shortForecast: "Partly Sunny",
      detailedForecast: "Partly Sunny, with a high near 57.",
      sky: { condition: "partly-cloudy", night: false },
    })
    // "ovc/rain_showers,40" is two conditions; the more severe one wins.
    expect(forecast.periods[2].sky).toEqual({ condition: "rain", night: false })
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
  const p = (
    name: string,
    isDaytime: boolean,
    temperature: number,
  ): Period => ({
    name,
    isDaytime,
    temperature,
    shortForecast: name,
    detailedForecast: name,
    sky: null,
  })

  test("the three days after today, each with the night after it", () => {
    const days = extendedDays([
      p("Today", true, 57),
      p("Tonight", false, 41),
      p("Sunday", true, 60),
      p("Sunday Night", false, 54),
      p("Monday", true, 48),
      p("Monday Night", false, 30),
      p("Tuesday", true, 45),
      p("Tuesday Night", false, 28),
      p("Wednesday", true, 50),
    ])
    expect(days.map(d => [d.name, d.low, d.high])).toEqual([
      ["SUN", 54, 60],
      ["MON", 30, 48],
      ["TUE", 28, 45],
    ])
  })

  test("a forecast that starts at night, and one that ends on a day", () => {
    const days = extendedDays([
      p("Tonight", false, 41),
      p("Sunday", true, 60),
      p("Sunday Night", false, 54),
      p("Monday", true, 48),
    ])
    expect(days.map(d => [d.name, d.low, d.high])).toEqual([
      ["SUN", 54, 60],
      ["MON", null, 48],
    ])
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
