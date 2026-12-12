import { describe, expect, test, vi } from "vitest"

import {
  PLACE_KEY,
  locationFromBrowser,
  locationFromQuery,
  savedPlace,
  savePlace,
  searchPlaces,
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

  test("waits for a late answer instead of giving up (#47)", async () => {
    vi.useFakeTimers()
    let answer: PositionCallback = () => {}
    const geo = geolocation(ok => {
      answer = ok
    })
    const pending = locationFromBrowser(geo)
    await vi.advanceTimersByTimeAsync(60_000)
    answer(position(40.7, -74))
    await expect(pending).resolves.toEqual({ latitude: 40.7, longitude: -74 })
    vi.useRealTimers()
  })

  test("is null when the person refuses", async () => {
    const geo = geolocation((_, fail) =>
      fail({ code: 1 } as GeolocationPositionError),
    )
    await expect(locationFromBrowser(geo)).resolves.toBeNull()
  })
})

function memoryStorage(entries: Record<string, string> = {}) {
  const map = new Map(Object.entries(entries))
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  } as Storage
}

const denver = { name: "Denver, Colorado", latitude: 39.74, longitude: -104.98 }

describe("savedPlace and savePlace", () => {
  test("a saved place reads back", () => {
    const storage = memoryStorage()
    savePlace(storage, denver)
    expect(savedPlace(storage)).toEqual(denver)
    savePlace(storage, null)
    expect(savedPlace(storage)).toBeNull()
  })

  test.each([
    ["nothing", undefined],
    ["not JSON", "{"],
    ["no name", JSON.stringify({ latitude: 1, longitude: 2 })],
    ["out of range", JSON.stringify({ ...denver, latitude: 120 })],
  ])("reads %s as no place", (_, raw) => {
    const storage = memoryStorage(raw === undefined ? {} : { [PLACE_KEY]: raw })
    expect(savedPlace(storage)).toBeNull()
  })

  test("a store that throws keeps and reads nothing, and never throws", () => {
    const blocked = {
      getItem: () => {
        throw new Error("SecurityError")
      },
      setItem: () => {
        throw new Error("SecurityError")
      },
    } as unknown as Storage
    expect(() => savePlace(blocked, denver)).not.toThrow()
    expect(savedPlace(blocked)).toBeNull()
    expect(savedPlace(undefined)).toBeNull()
  })
})

describe("searchPlaces", () => {
  test("asks for US matches and names each with its state", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () =>
      Response.json({
        results: [
          {
            name: "Denver",
            admin1: "Colorado",
            latitude: 39.74,
            longitude: -104.98,
          },
          {
            name: "Denver",
            admin1: "Iowa",
            latitude: 42.67,
            longitude: -92.34,
          },
        ],
      }),
    )
    await expect(searchPlaces(" Denver ", fetchImpl)).resolves.toEqual([
      denver,
      { name: "Denver, Iowa", latitude: 42.67, longitude: -92.34 },
    ])
    const url = new URL(String(fetchImpl.mock.calls[0][0]))
    expect(url.origin).toBe("https://geocoding-api.open-meteo.com")
    expect(url.searchParams.get("name")).toBe("Denver")
    expect(url.searchParams.get("countryCode")).toBe("US")
  })

  test("no match is an empty list, and a blank query asks nothing", async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json({ generationtime_ms: 0.1 }),
    )
    await expect(searchPlaces("zzzz", fetchImpl)).resolves.toEqual([])
    await expect(searchPlaces("  ", fetchImpl)).resolves.toEqual([])
    expect(fetchImpl).toHaveBeenCalledTimes(1)
  })

  test("a failed search says so", async () => {
    const fetchImpl = vi.fn(async () => new Response("", { status: 503 }))
    await expect(searchPlaces("30303", fetchImpl)).rejects.toThrow("503")
  })
})
