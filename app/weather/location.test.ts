import { describe, expect, test, vi } from "vitest"

import {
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

describe("savedPlace and savePlace (#47)", () => {
  const portland = {
    name: "Portland, Oregon",
    latitude: 45.52,
    longitude: -122.68,
  }

  test("a saved place comes back on the next visit, and null forgets it", () => {
    savePlace(localStorage, portland)
    expect(savedPlace(localStorage)).toEqual(portland)
    savePlace(localStorage, null)
    expect(savedPlace(localStorage)).toBeNull()
  })

  test("a position with no name, as the browser gives, comes back too (#121)", () => {
    savePlace(localStorage, { latitude: 40.7, longitude: -74 })
    expect(savedPlace(localStorage)).toEqual({ latitude: 40.7, longitude: -74 })
    localStorage.setItem(
      "weather-star:place",
      JSON.stringify({ name: 7, latitude: 40.7, longitude: -74 }),
    )
    expect(savedPlace(localStorage)).toBeNull()
    localStorage.clear()
  })

  test("junk, a place off the globe and a storage that throws all read as none", () => {
    localStorage.setItem("weather-star:place", "{not json")
    expect(savedPlace(localStorage)).toBeNull()
    localStorage.setItem(
      "weather-star:place",
      JSON.stringify({ ...portland, latitude: 200 }),
    )
    expect(savedPlace(localStorage)).toBeNull()
    const broken = {
      getItem: () => {
        throw new Error("blocked")
      },
      setItem: () => {
        throw new Error("blocked")
      },
    } as unknown as Storage
    expect(savedPlace(broken)).toBeNull()
    expect(() => savePlace(broken, portland)).not.toThrow()
    localStorage.clear()
  })
})

describe("searchPlaces (#47)", () => {
  const answer = (body: unknown, status = 200) =>
    vi.fn<typeof fetch>(
      async () => new Response(JSON.stringify(body), { status }),
    )

  test("asks the geocoder for US places and names each with its state", async () => {
    const fetchImpl = answer({
      results: [
        {
          name: "Portland",
          admin1: "Oregon",
          latitude: 45.52,
          longitude: -122.68,
        },
        {
          name: "Portland",
          admin1: "Maine",
          latitude: 43.66,
          longitude: -70.26,
        },
      ],
    })
    await expect(searchPlaces(" Portland ", fetchImpl)).resolves.toEqual([
      { name: "Portland, Oregon", latitude: 45.52, longitude: -122.68 },
      { name: "Portland, Maine", latitude: 43.66, longitude: -70.26 },
    ])
    const url = new URL(String(fetchImpl.mock.calls[0][0]))
    expect(url.origin).toBe("https://geocoding-api.open-meteo.com")
    expect(url.searchParams.get("name")).toBe("Portland")
    expect(url.searchParams.get("countryCode")).toBe("US")
  })

  test("no match is an empty list, a blank query asks nothing, and a failure says so", async () => {
    await expect(searchPlaces("Nowhere", answer({}))).resolves.toEqual([])
    const unused = answer({})
    await expect(searchPlaces("  ", unused)).resolves.toEqual([])
    expect(unused).not.toHaveBeenCalled()
    await expect(searchPlaces("Portland", answer({}, 500))).rejects.toThrow(
      "500",
    )
  })
})
