import { expect, test } from "vitest"

import {
  distance,
  height,
  pressure,
  speed,
  speedUnit,
  temperature,
} from "./display"

test("imperial values pass through as loaded (#94)", () => {
  expect(temperature(70, "imperial")).toBe(70)
  expect(speed(10, "imperial")).toBe(10)
  expect(speedUnit("imperial")).toBe("MPH")
  expect(pressure(30.1, "imperial")).toBe("30.10")
  expect(distance(10, "imperial")).toBe("10 mi.")
  expect(distance(0.25, "imperial")).toBe("0.25 mi.")
  expect(height(1200, "imperial")).toBe("1,200 ft.")
})

test("metric values are converted and rounded as a metric screen would set them (#94)", () => {
  expect(temperature(70, "metric")).toBe(21)
  expect(temperature(32, "metric")).toBe(0)
  expect(temperature(-40, "metric")).toBe(-40)
  expect(speed(10, "metric")).toBe(16)
  expect(speedUnit("metric")).toBe("KM/H")
  expect(pressure(30.12, "metric")).toBe("1020")
  expect(distance(10, "metric")).toBe("16 km")
  expect(distance(0.25, "metric")).toBe("0.4 km")
  expect(height(1200, "metric")).toBe("370 m")
  expect(height(12000, "metric")).toBe("3,660 m")
})

test("each value is rounded once, from the loader's exact reading (#94)", () => {
  // What the loaders hand over for 0.3°C, 3700 m, 15 km/h and 1018.45 hPa;
  // rounded to US units first, these read 1°C, 3 km, 14 km/h and 1019 hPa.
  const f = (0.3 * 9) / 5 + 32
  const miles = 3700 / 1609.344
  const mph = 15 * 0.621371
  const inHg = 101845 / 3386.389
  expect(temperature(f, "metric")).toBe(0)
  expect(temperature(f, "imperial")).toBe(33)
  expect(distance(miles, "metric")).toBe("4 km")
  expect(distance(miles, "imperial")).toBe("2 mi.")
  expect(speed(mph, "metric")).toBe(15)
  expect(speed(mph, "imperial")).toBe(9)
  expect(pressure(inHg, "metric")).toBe("1018")
  expect(pressure(inHg, "imperial")).toBe("30.07")
  expect(distance(400 / 1609.344, "imperial")).toBe("0.25 mi.")
  expect(height(1524 / 0.3048, "imperial")).toBe("5,000 ft.")
  expect(height(2440 / 0.3048, "metric")).toBe("2,440 m")
})
