import { describe, expect, test } from "vitest"

import {
  toCompass,
  toFahrenheit,
  toFeet,
  toInchesOfMercury,
  toMiles,
  toMph,
  toPercent,
} from "./units"

const q = (unitCode: string, value: number | null) => ({ unitCode, value })

describe("unit conversions", () => {
  // Every conversion is exact: the screens round once, in the viewer's
  // units, so a metric value never starts from a rounded US one (#94).
  test("Celsius becomes degrees Fahrenheit, unrounded (#94)", () => {
    expect(toFahrenheit(q("wmoUnit:degC", 0))).toBe(32)
    expect(toFahrenheit(q("wmoUnit:degC", 21.1))).toBeCloseTo(69.98, 10)
    expect(toFahrenheit(q("wmoUnit:degC", 0.3))).toBeCloseTo(32.54, 10)
    expect(toFahrenheit(q("wmoUnit:degC", -40))).toBe(-40)
    expect(toFahrenheit(q("wmoUnit:degF", 71.6))).toBe(71.6)
  })

  test("wind speed becomes miles per hour from any NWS unit, unrounded (#94)", () => {
    expect(toMph(q("wmoUnit:km_h-1", 16.09))).toBeCloseTo(9.998, 3)
    expect(toMph(q("wmoUnit:m_s-1", 4.47))).toBeCloseTo(9.999, 3)
    expect(toMph(q("wmoUnit:kt", 10))).toBeCloseTo(11.508, 3)
  })

  test("pascals become inches of mercury, unrounded (#94)", () => {
    expect(toInchesOfMercury(q("wmoUnit:Pa", 101325))).toBeCloseTo(29.9213, 4)
  })

  test("meters become miles, unrounded (#94)", () => {
    expect(toMiles(q("wmoUnit:m", 16093))).toBeCloseTo(9.9997, 4)
    expect(toMiles(q("wmoUnit:m", 400))).toBeCloseTo(0.2485, 4)
  })

  test("a ceiling in meters becomes feet, unrounded (#94)", () => {
    expect(toFeet(q("wmoUnit:m", 1524))).toBeCloseTo(5000, 10)
  })

  test("humidity rounds to a whole percent", () => {
    expect(toPercent(q("wmoUnit:percent", 45.62))).toBe(46)
  })

  test("a bearing becomes one of sixteen compass points", () => {
    expect(toCompass(q("wmoUnit:degree_(angle)", 0))).toBe("N")
    expect(toCompass(q("wmoUnit:degree_(angle)", 292.5))).toBe("WNW")
    expect(toCompass(q("wmoUnit:degree_(angle)", 350))).toBe("N")
    expect(toCompass(q("wmoUnit:degree_(angle)", 180))).toBe("S")
  })

  test("a missing reading passes through as null", () => {
    for (const convert of [
      toFahrenheit,
      toMph,
      toInchesOfMercury,
      toMiles,
      toFeet,
      toPercent,
      toCompass,
    ]) {
      expect(convert(q("wmoUnit:degC", null))).toBeNull()
      expect(convert(undefined)).toBeNull()
    }
  })
})
