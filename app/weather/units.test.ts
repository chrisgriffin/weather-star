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
  test("Celsius becomes whole degrees Fahrenheit", () => {
    expect(toFahrenheit(q("wmoUnit:degC", 0))).toBe(32)
    expect(toFahrenheit(q("wmoUnit:degC", 21.1))).toBe(70)
    expect(toFahrenheit(q("wmoUnit:degC", -40))).toBe(-40)
    expect(toFahrenheit(q("wmoUnit:degF", 71.6))).toBe(72)
  })

  test("wind speed becomes whole miles per hour from any NWS unit", () => {
    expect(toMph(q("wmoUnit:km_h-1", 16.09))).toBe(10)
    expect(toMph(q("wmoUnit:m_s-1", 4.47))).toBe(10)
    expect(toMph(q("wmoUnit:kt", 10))).toBe(12)
  })

  test("pascals become inches of mercury to two decimals", () => {
    expect(toInchesOfMercury(q("wmoUnit:Pa", 101325))).toBe(29.92)
  })

  test("meters become miles, with quarter miles below one", () => {
    expect(toMiles(q("wmoUnit:m", 16093))).toBe(10)
    expect(toMiles(q("wmoUnit:m", 400))).toBe(0.25)
  })

  test("a ceiling in meters becomes feet to the nearest hundred", () => {
    expect(toFeet(q("wmoUnit:m", 1524))).toBe(5000)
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
