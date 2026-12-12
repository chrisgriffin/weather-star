import { act, renderHook } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"

import { DEFAULT_LOCATION, savePlace } from "./location"
import { useLocation } from "./use-location"

const portland = {
  name: "Portland, Oregon",
  latitude: 45.52,
  longitude: -122.68,
}

/** A browser whose answer the test gives when it chooses. */
function browser() {
  let answer: PositionCallback = () => {}
  const geolocation = {
    getCurrentPosition: vi.fn((ok: PositionCallback) => {
      answer = ok
    }),
  } as unknown as Geolocation
  const respond = (latitude: number, longitude: number) =>
    act(() =>
      answer({ coords: { latitude, longitude } } as GeolocationPosition),
    )
  return { geolocation, respond }
}

afterEach(() => {
  localStorage.clear()
})

test("the address wins and the browser is never asked", () => {
  const { geolocation } = browser()
  const { result } = renderHook(() =>
    useLocation("?lat=1&lon=2", localStorage, geolocation),
  )
  expect(result.current.location).toEqual({ latitude: 1, longitude: 2 })
  expect(result.current.source).toBe("address")
  expect(geolocation.getCurrentPosition).not.toHaveBeenCalled()
})

test("a saved place comes next, still without asking", () => {
  savePlace(localStorage, portland)
  const { geolocation } = browser()
  const { result } = renderHook(() =>
    useLocation("", localStorage, geolocation),
  )
  expect(result.current.location).toEqual(portland)
  expect(result.current.source).toBe("saved")
  expect(geolocation.getCurrentPosition).not.toHaveBeenCalled()
})

test("with neither, the default shows and the browser's late answer replaces it", () => {
  const { geolocation, respond } = browser()
  const { result } = renderHook(() =>
    useLocation("", localStorage, geolocation),
  )
  expect(result.current.location).toEqual(DEFAULT_LOCATION)
  expect(result.current.source).toBe("default")
  respond(40.7, -74)
  expect(result.current.location).toEqual({ latitude: 40.7, longitude: -74 })
  expect(result.current.source).toBe("browser")
})

test("a place chosen before the browser answers is not overridden by it", () => {
  const { geolocation, respond } = browser()
  const { result } = renderHook(() =>
    useLocation("", localStorage, geolocation),
  )
  act(() => result.current.choose(portland))
  respond(40.7, -74)
  expect(result.current.location).toEqual(portland)
  expect(JSON.parse(localStorage.getItem("weather-star:place")!)).toEqual(
    portland,
  )
})

test("asking the browser forgets the saved place", async () => {
  savePlace(localStorage, portland)
  const geolocation = {
    getCurrentPosition: vi.fn((ok: PositionCallback) =>
      ok({ coords: { latitude: 40.7, longitude: -74 } } as GeolocationPosition),
    ),
  } as unknown as Geolocation
  const { result } = renderHook(() =>
    useLocation("", localStorage, geolocation),
  )
  await act(async () => {
    expect(await result.current.askBrowser()).toBe(true)
  })
  expect(result.current.source).toBe("browser")
  expect(localStorage.getItem("weather-star:place")).toBeNull()
})

test("a place chosen while the browser decides stands over its late answer (#48)", async () => {
  const { geolocation, respond } = browser()
  const { result } = renderHook(() =>
    useLocation("?lat=1&lon=2", localStorage, geolocation),
  )
  let asked: Promise<boolean> = Promise.resolve(false)
  act(() => {
    asked = result.current.askBrowser()
  })
  act(() => result.current.choose(portland))
  respond(40.7, -74)
  await act(async () => {
    expect(await asked).toBe(true)
  })
  expect(result.current.location).toEqual(portland)
  expect(result.current.source).toBe("saved")
  expect(JSON.parse(localStorage.getItem("weather-star:place")!)).toEqual(
    portland,
  )
})
