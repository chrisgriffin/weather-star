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

test("the browser's answer is kept, and the next visit opens on it without asking (#121)", () => {
  const first = browser()
  renderHook(() => useLocation("", localStorage, first.geolocation))
  first.respond(40.7, -74)

  const next = browser()
  const { result } = renderHook(() =>
    useLocation("", localStorage, next.geolocation),
  )
  expect(result.current.location).toEqual({ latitude: 40.7, longitude: -74 })
  expect(result.current.source).toBe("saved")
  expect(next.geolocation.getCurrentPosition).not.toHaveBeenCalled()
})

test("a place in the address is not kept (#121)", () => {
  savePlace(localStorage, portland)
  renderHook(() =>
    useLocation("?lat=1&lon=2", localStorage, browser().geolocation),
  )
  const { result } = renderHook(() =>
    useLocation("", localStorage, browser().geolocation),
  )
  expect(result.current.location).toEqual(portland)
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

test("asking the browser keeps its answer in place of the saved place, for the next visit too (#121)", async () => {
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
  const next = renderHook(() =>
    useLocation("", localStorage, browser().geolocation),
  )
  expect(next.result.current.location).toEqual({
    latitude: 40.7,
    longitude: -74,
  })
  expect(next.result.current.source).toBe("saved")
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

test("the load-time answer arriving after Use my location does not override it", async () => {
  const answers: PositionCallback[] = []
  const geolocation = {
    getCurrentPosition: vi.fn((ok: PositionCallback) => {
      answers.push(ok)
    }),
  } as unknown as Geolocation
  const give = (ok: PositionCallback, latitude: number, longitude: number) =>
    ok({ coords: { latitude, longitude } } as GeolocationPosition)
  const { result } = renderHook(() =>
    useLocation("", localStorage, geolocation),
  )
  const [loadTime] = answers
  let asked: Promise<boolean> = Promise.resolve(false)
  act(() => {
    asked = result.current.askBrowser()
  })
  give(answers[1], 40.7, -74)
  await act(async () => {
    expect(await asked).toBe(true)
  })
  act(() => give(loadTime, 1, 2))
  expect(result.current.location).toEqual({ latitude: 40.7, longitude: -74 })
  expect(result.current.source).toBe("browser")
  expect(JSON.parse(localStorage.getItem("weather-star:place")!)).toEqual({
    latitude: 40.7,
    longitude: -74,
  })
})

test("a load-time answer while Use my location waits is replaced by the newer answer", async () => {
  const answers: PositionCallback[] = []
  const geolocation = {
    getCurrentPosition: vi.fn((ok: PositionCallback) => {
      answers.push(ok)
    }),
  } as unknown as Geolocation
  const give = (ok: PositionCallback, latitude: number, longitude: number) =>
    ok({ coords: { latitude, longitude } } as GeolocationPosition)
  const { result } = renderHook(() =>
    useLocation("", localStorage, geolocation),
  )
  let asked: Promise<boolean> = Promise.resolve(false)
  act(() => {
    asked = result.current.askBrowser()
  })
  act(() => give(answers[0], 1, 2))
  give(answers[1], 40.7, -74)
  await act(async () => {
    expect(await asked).toBe(true)
  })
  expect(result.current.location).toEqual({ latitude: 40.7, longitude: -74 })
  expect(JSON.parse(localStorage.getItem("weather-star:place")!)).toEqual({
    latitude: 40.7,
    longitude: -74,
  })
})
