import { act, renderHook } from "@testing-library/react"
import { beforeEach, expect, test } from "vitest"

import {
  DEFAULT_SETTINGS,
  saveSettings,
  savedSettings,
  useSettings,
} from "./settings"

beforeEach(() => localStorage.clear())

test("with nothing saved, the settings are imperial and a 12-hour clock (#94)", () => {
  expect(savedSettings(undefined)).toEqual({ units: "imperial", clock: "12" })
  expect(savedSettings(localStorage)).toEqual(DEFAULT_SETTINGS)
})

test("saved settings are read back on the next visit (#94)", () => {
  saveSettings(localStorage, { units: "metric", clock: "24" })
  expect(savedSettings(localStorage)).toEqual({ units: "metric", clock: "24" })
})

test("junk, or an unknown value, falls back to the default for that choice (#94)", () => {
  localStorage.setItem("weather-star:settings", "{not json")
  expect(savedSettings(localStorage)).toEqual(DEFAULT_SETTINGS)
  localStorage.setItem(
    "weather-star:settings",
    JSON.stringify({ units: "kelvin", clock: "24" }),
  )
  expect(savedSettings(localStorage)).toEqual({
    units: "imperial",
    clock: "24",
  })
})

test("storage that throws is the same as none (#94)", () => {
  const blocked = {
    getItem: () => {
      throw new Error("blocked")
    },
    setItem: () => {
      throw new Error("blocked")
    },
  } as unknown as Storage
  expect(savedSettings(blocked)).toEqual(DEFAULT_SETTINGS)
  expect(() => saveSettings(blocked, DEFAULT_SETTINGS)).not.toThrow()
})

test("a change is applied and saved, keeping the other choice (#94)", () => {
  const { result } = renderHook(() => useSettings(localStorage))
  act(() => result.current[1]({ units: "metric" }))
  expect(result.current[0]).toEqual({ units: "metric", clock: "12" })
  expect(savedSettings(localStorage)).toEqual({ units: "metric", clock: "12" })
})
