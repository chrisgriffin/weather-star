import { readFileSync } from "node:fs"

import { expect, test, vi } from "vitest"

import {
  currentConditions,
  fakeNwsFetch,
  observationResponse,
} from "../weather/fixtures"
import {
  citiesOnMap,
  crowds,
  type KnownCity,
  LABEL_FONT_PX,
  LABEL_ICON_PX,
  LABEL_TRACKING_EM,
  labelBox,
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
    expect(citiesOnMap(center).length).toBeGreaterThan(2)
  }
})

test("keeps every label whole on the map, clear of the others, across the lower 48 (#60)", () => {
  // Asheville falls 20px in from the left edge: too near for its label.
  const center = { latitude: 34.6, longitude: -79.25 }
  const names = citiesOnMap(center).map(c => c.name)
  expect(names).not.toContain("Asheville")
  expect(names.filter(n => n === "Greenville").length).toBeLessThanOrEqual(1)
  for (let latitude = 25; latitude <= 49; latitude += 0.5) {
    for (let longitude = -124.5; longitude <= -67; longitude += 0.5) {
      const { project } = projector({ latitude, longitude })
      const boxes = citiesOnMap({ latitude, longitude }).map(c =>
        labelBox(c.name, ...project(c)),
      )
      boxes.forEach((box, i) => {
        expect(box.left).toBeGreaterThanOrEqual(0)
        expect(box.right).toBeLessThanOrEqual(MAP.width)
        expect(box.top).toBeGreaterThanOrEqual(0)
        expect(box.bottom).toBeLessThanOrEqual(MAP.height)
        boxes.slice(i + 1).forEach(other => {
          expect(crowds(box, other)).toBe(false)
        })
      })
    }
  }
})

test("sizes a label by its name, never narrower than its reading (#60)", () => {
  const short = labelBox("Rome", 100, 100)
  const long = labelBox("Colorado Springs", 100, 100)
  expect(short.right - short.left).toBeCloseTo(122.4)
  expect(long.right - long.left).toBeCloseTo(249.6)
  expect(long.bottom - long.top).toBe(86)
})

test("prefers the bigger of two crowded cities (#60)", () => {
  const names = citiesOnMap(atlanta, [
    city("Small", 33.76, -84.4, 1000),
    city("Big", 33.75, -84.39, 500000),
  ]).map(c => c.name)
  expect(names).toEqual(["Big"])
})

test("labels the city the map is centered on before any bigger neighbor, for every listed city (#129)", () => {
  expect(citiesOnMap({ latitude: 33.8303, longitude: -116.5453 })[0].name).toBe(
    "Palm Springs",
  )
  const left = US_CITIES.filter(c => !citiesOnMap(c).includes(c))
  expect(left.map(c => c.name)).toEqual([])
  // Off any city's label, the map has no center city: largest first.
  const names = citiesOnMap(atlanta, [
    city("Small", 34.3, -84.388, 1000),
    city("Big", 34.31, -84.388, 500000),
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
      temperature: currentConditions.temperature,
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

test("the label box spaces labels at the stylesheet's sizes: 30px bold Courier, tracked in, and a 56px icon (#129)", () => {
  // The token source, not the generated tokens/css/tokens.css, which a clean
  // checkout lacks until `npm run build:tokens` makes it.
  const json = (tier: string) =>
    JSON.parse(
      readFileSync(`tokens/json/${tier}/typography.json`, "utf8"),
    ) as Record<string, Record<string, { $value: unknown }>>
  const semantic = json("semantics")
  const primitive = json("primitives")
  const resolve = (group: string, alias: unknown) =>
    primitive[group][String(alias).match(/^\{[a-z-]+\.(.+)\}$/)![1]].$value
  const css = readFileSync("app/screens/local-radar.module.css", "utf8")
  const city = css.match(/\.city \{[^}]*\}/)![0]
  const size = city.match(/font-size: var\(--ws-font-size-([a-z0-9]+)\)/)![1]
  expect(resolve("font-size", semantic["font-size"][size].$value)).toEqual({
    value: LABEL_FONT_PX,
    unit: "px",
  })
  expect(city).toContain("font-family: var(--ws-font-family-map)")
  expect(city).toContain("font-weight: var(--ws-font-weight-bold)")
  expect(city).toContain(`letter-spacing: ${LABEL_TRACKING_EM}em`)
  expect(resolve("font-family", semantic["font-family"].map.$value)).toEqual([
    "Courier Prime",
    "Courier New",
    "Courier",
    "monospace",
  ])
  for (const page of ["index.html", ".storybook/preview-head.html"])
    expect(readFileSync(page, "utf8")).toContain(
      "family=Courier+Prime:wght@700",
    )
  const icon = css.match(/\.icon \{[^}]*\}/)![0]
  expect(icon).toContain(`width: ${LABEL_ICON_PX}px;`)
  expect(icon).toContain(`height: ${LABEL_ICON_PX}px;`)
})
