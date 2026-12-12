import { describe, expect, test, vi } from "vitest"

import {
  DEFAULT_LOCATION,
  locationFromBrowser,
  locationFromQuery,
  resolveLocation,
} from "./location"

const position = (latitude: number, longitude: number) =>
  ({ coords: { latitude, longitude } }) as GeolocationPosition

function geolocation(
  answer: (ok: PositionCallback, fail: PositionErrorCallback) => void,
) {
  return {
    getCurrentPosition: vi.fn((ok, fail) => answer(ok, fail!)),
  } as unknown as Geolocation
}

describe("locationFromQuery", () => {
  test("reads lat and lon from the address", () => {
    expect(locationFromQuery("?lat=34.05&lon=-118.25")).toEqual({
      latitude: 34.05,
      longitude: -118.25,
    })
  })

  test.each(["", "?lat=34", "?lat=abc&lon=1", "?lat=91&lon=0", "?lat=&lon="])(
    "ignores %j",
    search => {
      expect(locationFromQuery(search)).toBeNull()
    },
  )
})

describe("locationFromBrowser", () => {
  test("is null when the browser has no geolocation", async () => {
    await expect(locationFromBrowser(undefined)).resolves.toBeNull()
  })

  test("is the browser's position when it answers", async () => {
    const geo = geolocation(ok => ok(position(40.7, -74)))
    await expect(locationFromBrowser(geo)).resolves.toEqual({
      latitude: 40.7,
      longitude: -74,
    })
  })

  test("is null when the prompt is never answered (#44)", async () => {
    vi.useFakeTimers()
    const geo = geolocation(() => {})
    const pending = locationFromBrowser(geo, 8000)
    await vi.advanceTimersByTimeAsync(8000)
    await expect(pending).resolves.toBeNull()
    vi.useRealTimers()
  })

  test("is null when the person refuses", async () => {
    const geo = geolocation((_, fail) =>
      fail({ code: 1 } as GeolocationPositionError),
    )
    await expect(locationFromBrowser(geo)).resolves.toBeNull()
  })
})

describe("resolveLocation", () => {
  test("the address wins without asking the browser", async () => {
    const geo = geolocation(ok => ok(position(40.7, -74)))
    await expect(resolveLocation("?lat=1&lon=2", geo)).resolves.toEqual({
      latitude: 1,
      longitude: 2,
    })
    expect(geo.getCurrentPosition).not.toHaveBeenCalled()
  })

  test("falls back to the default when nothing else answers", async () => {
    await expect(resolveLocation("", undefined)).resolves.toEqual(
      DEFAULT_LOCATION,
    )
  })
})
