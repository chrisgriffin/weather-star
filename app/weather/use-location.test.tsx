import { act, renderHook } from "@testing-library/react"
import { expect, test, vi } from "vitest"

import { DEFAULT_LOCATION, PLACE_KEY } from "./location"
import { type LocationEnv, useLocation } from "./use-location"

const denver = { name: "Denver, Colorado", latitude: 39.74, longitude: -104.98 }

/** A geolocation whose prompt the test answers when it likes. */
function prompt() {
  const pending: PositionCallback[] = []
  const geolocation = {
    getCurrentPosition: vi.fn((ok: PositionCallback) => pending.push(ok)),
  } as unknown as Geolocation
  const answer = (latitude: number, longitude: number) =>
    act(() => {
      for (const ok of pending.splice(0))
        ok({ coords: { latitude, longitude } } as GeolocationPosition)
    })
  return { geolocation, answer }
}

function env(overrides: Partial<LocationEnv> = {}): LocationEnv {
  const map = new Map<string, string>()
  const storage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  } as Storage
  return { search: "", storage, geolocation: undefined, ...overrides }
}

test("with nothing saved, starts on the default and moves when the browser answers late (#47)", async () => {
  const { geolocation, answer } = prompt()
  const { result } = renderHook(() => useLocation(env({ geolocation })))
  expect(result.current.location).toEqual(DEFAULT_LOCATION)
  await answer(40.7, -74)
  expect(result.current.location).toEqual({ latitude: 40.7, longitude: -74 })
})

test("a saved place is used and the browser is not asked", () => {
  const { geolocation } = prompt()
  const e = env({ geolocation })
  e.storage!.setItem(PLACE_KEY, JSON.stringify(denver))
  const { result } = renderHook(() => useLocation(e))
  expect(result.current.location).toEqual({
    latitude: 39.74,
    longitude: -104.98,
  })
  expect(geolocation.getCurrentPosition).not.toHaveBeenCalled()
})

test("the address wins over a saved place", () => {
  const e = env({ search: "?lat=1&lon=2" })
  e.storage!.setItem(PLACE_KEY, JSON.stringify(denver))
  const { result } = renderHook(() => useLocation(e))
  expect(result.current.location).toEqual({ latitude: 1, longitude: 2 })
})

test("choosing a place saves it, and a browser answer after the choice is ignored", async () => {
  const { geolocation, answer } = prompt()
  const e = env({ geolocation })
  const { result } = renderHook(() => useLocation(e))
  act(() => result.current.choose(denver))
  expect(result.current.location).toEqual({
    latitude: 39.74,
    longitude: -104.98,
  })
  expect(JSON.parse(e.storage!.getItem(PLACE_KEY)!)).toEqual(denver)
  await answer(40.7, -74)
  expect(result.current.location.latitude).toBe(39.74)
})

test("use my location forgets the saved place and moves to the browser's answer", async () => {
  const { geolocation, answer } = prompt()
  const e = env({ geolocation })
  e.storage!.setItem(PLACE_KEY, JSON.stringify(denver))
  const { result } = renderHook(() => useLocation(e))
  act(() => result.current.locateMe())
  expect(e.storage!.getItem(PLACE_KEY)).toBeNull()
  expect(geolocation.getCurrentPosition).toHaveBeenCalledTimes(1)
  await answer(40.7, -74)
  expect(result.current.location).toEqual({ latitude: 40.7, longitude: -74 })
})
