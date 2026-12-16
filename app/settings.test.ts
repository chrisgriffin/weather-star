import { act, renderHook } from "@testing-library/react"
import { beforeEach, expect, test } from "vitest"

import {
  DEFAULT_SETTINGS,
  saveSettings,
  savedSettings,
  useSettings,
} from "./settings"

beforeEach(() => localStorage.clear())

test("with nothing saved, the settings are imperial, a 12-hour clock and the CRT effect on (#94, #118)", () => {
  expect(savedSettings(undefined)).toEqual({
    units: "imperial",
    clock: "12",
    crt: "on",
  })
  expect(savedSettings(localStorage)).toEqual(DEFAULT_SETTINGS)
})

test("saved settings are read back on the next visit (#94)", () => {
  saveSettings(localStorage, { units: "metric", clock: "24", crt: "off" })
  expect(savedSettings(localStorage)).toEqual({
    units: "metric",
    clock: "24",
    crt: "off",
  })
})

test("junk, or an unknown value, falls back to the default for that choice (#94)", () => {
  localStorage.setItem("weather-star:settings", "{not json")
  expect(savedSettings(localStorage)).toEqual(DEFAULT_SETTINGS)
  localStorage.setItem(
    "weather-star:settings",
    JSON.stringify({ units: "kelvin", clock: "24", crt: "maybe" }),
  )
  expect(savedSettings(localStorage)).toEqual({
    units: "imperial",
    clock: "24",
    crt: "on",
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
  const changed = { units: "metric", clock: "12", crt: "on" }
  expect(result.current[0]).toEqual(changed)
  expect(savedSettings(localStorage)).toEqual(changed)
  act(() => result.current[1]({ crt: "off" }))
  expect(savedSettings(localStorage)).toEqual({ ...changed, crt: "off" })
})
