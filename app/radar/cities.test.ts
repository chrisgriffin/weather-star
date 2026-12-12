import { expect, test, vi } from "vitest"

import { fakeNwsFetch, observationResponse } from "../weather/fixtures"
import {
  citiesOnMap,
  type KnownCity,
  loadRadarCities,
  MAX_CITIES,
} from "./cities"
import { MAP, projector } from "./map"
import US_CITIES from "./us-cities.json"

const atlanta = { latitude: 33.749, longitude: -84.388 }

const city = (
  name: string,
  latitude: number,
  longitude: number,
  population: number,
): KnownCity => ({ name, latitude, longitude, population })

test("labels the largest cities on the map around Atlanta from the list (#60)", () => {
  const names = citiesOnMap(atlanta).map(c => c.name)
  expect(names[0]).toBe("Atlanta")
  expect(names).toContain("Birmingham")
  expect(names).not.toContain("Miami")
  expect(names.length).toBeLessThanOrEqual(MAX_CITIES)
})

test("never puts two labels on top of each other, nor off the map (#60)", () => {
  for (const center of [
    atlanta,
    { latitude: 40.71, longitude: -74.0 },
    { latitude: 39.74, longitude: -104.99 },
  ]) {
    const { project } = projector(center)
    const spots = citiesOnMap(center).map(c => project(c))
    expect(spots.length).toBeGreaterThan(2)
    spots.forEach(([x, y], i) => {
      expect(x).toBeGreaterThan(0)
      expect(x).toBeLessThan(MAP.width)
      expect(y).toBeGreaterThan(0)
      expect(y).toBeLessThan(MAP.height)
      spots.slice(i + 1).forEach(([ox, oy]) => {
        expect(Math.abs(ox - x) >= 130 || Math.abs(oy - y) >= 64).toBe(true)
      })
    })
  }
})

test("prefers the bigger of two crowded cities (#60)", () => {
  const names = citiesOnMap(atlanta, [
    city("Small", 33.76, -84.4, 1000),
    city("Big", 33.75, -84.39, 500000),
  ]).map(c => c.name)
  expect(names).toEqual(["Big"])
})

test("reads each city's latest observation (#60)", async () => {
  const cities = await loadRadarCities(atlanta, vi.fn(fakeNwsFetch()), [
    city("Atlanta", 33.749, -84.388, 500000),
  ])
  expect(cities).toEqual([
    {
      name: "Atlanta",
      location: { latitude: 33.749, longitude: -84.388 },
      temperature: 54,
      sky: { condition: "partly-cloudy", night: false },
    },
  ])
})

test("leaves off a city with no temperature or no answer (#60)", async () => {
  const noTemp = fakeNwsFetch({
    observation: new Response(
      JSON.stringify({
        properties: {
          ...observationResponse.properties,
          temperature: { value: null, unitCode: "wmoUnit:degC" },
        },
      }),
    ),
  })
  await expect(
    loadRadarCities(atlanta, vi.fn(noTemp), [
      city("Atlanta", 33.749, -84.388, 1),
    ]),
  ).resolves.toEqual([])
  const down = vi.fn(async () => new Response("{}", { status: 500 }))
  await expect(loadRadarCities(atlanta, down)).resolves.toEqual([])
})

test("every listed city has a name and a place in the US (#60)", () => {
  expect(US_CITIES.length).toBeGreaterThan(200)
  for (const c of US_CITIES) {
    expect(c.name).not.toBe("")
    expect(c.latitude).toBeGreaterThan(18)
    expect(c.latitude).toBeLessThan(72)
    expect(c.longitude).toBeLessThan(-66)
    expect(c.longitude).toBeGreaterThan(-180)
  }
})
