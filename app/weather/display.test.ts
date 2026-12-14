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
