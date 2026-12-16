import { act, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { expectNoViolations } from "../../test-utils/axe"
import type { RadarCity } from "../radar/cities"
import { MAP, RADAR_FRAMES, tilesFor, ZOOM } from "../radar/map"
import { ScreenSizeContext } from "../screen-size"
import { FRAME_MS, LocalRadarPanel, RadarLegend } from "./local-radar"

const atlanta = { latitude: 33.749, longitude: -84.388 }
const cities: RadarCity[] = [
  {
    name: "Atlanta",
    location: { latitude: 33.763, longitude: -84.423 },
    temperature: 54,
    sky: { condition: "partly-cloudy", night: false },
  },
  {
    name: "Rome",
    location: { latitude: 34.257, longitude: -85.165 },
    temperature: 48,
    sky: null,
  },
]

const panel = (state: Parameters<typeof LocalRadarPanel>[0]["cities"]) =>
  render(<LocalRadarPanel center={atlanta} place="Atlanta" cities={state} />)

/** Every tile the screen asks for, by URL; none ever loads. */
let requested: { src: string; crossOrigin: string | null }[]

beforeEach(() => {
  vi.useFakeTimers()
  requested = []
  vi.stubGlobal(
    "Image",
    class {
      crossOrigin: string | null = null
      set src(src: string) {
        requested.push({ src, crossOrigin: this.crossOrigin })
      }
    },
  )
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

test("labels each city with its name, temperature and icon, at its place (#60)", () => {
  panel({ status: "ready", data: cities })
  const atl = screen.getByText("Atlanta").closest("li")!
  expect(atl).toHaveTextContent("54°")
  expect(atl.querySelector("svg")).not.toBeNull()
  expect(atl.style.left).toMatch(/px$/)
  const rome = screen.getByText("Rome").closest("li")!
  expect(rome).toHaveTextContent("48°")
  expect(rome.querySelector("svg")).toBeNull()
})

test("in metric, each city's temperature is °C (#94)", () => {
  render(
    <LocalRadarPanel
      center={atlanta}
      place="Atlanta"
      cities={{ status: "ready", data: cities }}
      units="metric"
    />,
  )
  // 54°F and 48°F.
  expect(screen.getByText("Atlanta").closest("li")).toHaveTextContent("12°")
  expect(screen.getByText("Rome").closest("li")).toHaveTextContent("9°")
})

test("loads every radar frame's tiles and shows one at a time, looping (#60)", () => {
  const { container } = panel({ status: "ready", data: [] })
  const frames = container.querySelectorAll("canvas.frame")
  expect(frames).toHaveLength(RADAR_FRAMES.length)
  expect(requested).toHaveLength(RADAR_FRAMES.length * tilesFor(atlanta).length)
  const active = () => [...frames].findIndex(f => f.hasAttribute("data-active"))
  expect(active()).toBe(0)
  act(() => vi.advanceTimersByTime(FRAME_MS))
  expect(active()).toBe(1)
  for (let i = 0; i < 20; i++) act(() => vi.advanceTimersByTime(FRAME_MS))
  expect(active()).toBeGreaterThanOrEqual(0)
})

test("draws each frame on a map-sized canvas, from tiles it may read back (#62)", () => {
  const { container } = panel({ status: "ready", data: [] })
  for (const canvas of container.querySelectorAll("canvas")) {
    expect(canvas.width).toBe(MAP.width)
    expect(canvas.height).toBe(MAP.height)
  }
  expect(requested.every(tile => tile.crossOrigin === "anonymous")).toBe(true)
})

test("on a wider screen, the map runs its width and loads the tiles it covers (#112)", () => {
  const { container } = render(
    <ScreenSizeContext value={{ width: 853, height: 480 }}>
      <LocalRadarPanel
        center={atlanta}
        place="Atlanta"
        cities={{ status: "ready", data: [] }}
      />
    </ScreenSizeContext>,
  )
  const wide = { width: 853, height: 372 }
  for (const canvas of container.querySelectorAll("canvas")) {
    expect(canvas.width).toBe(853)
    expect(canvas.height).toBe(372)
  }
  expect(container.querySelector("svg")).toHaveAttribute(
    "viewBox",
    "0 0 853 372",
  )
  expect(requested).toHaveLength(
    RADAR_FRAMES.length * tilesFor(atlanta, ZOOM, wide).length,
  )
})

test("shows the radar while the cities load or fail (#60)", () => {
  const { container, rerender } = panel({ status: "loading" })
  expect(container.querySelectorAll("canvas").length).toBeGreaterThan(0)
  rerender(
    <LocalRadarPanel
      center={atlanta}
      place="Atlanta"
      cities={{ status: "error", message: "down" }}
    />,
  )
  expect(container.querySelectorAll("canvas").length).toBeGreaterThan(0)
  expect(screen.queryByRole("listitem")).toBeNull()
})

test("names the map, its legend set apart for the header (#60, #66)", () => {
  panel({ status: "ready", data: cities })
  const map = screen.getByRole("figure", { name: "Radar around Atlanta" })
  expect(map).not.toHaveTextContent(/Light|Heavy/)
  expect(map.querySelector("canvas")).toHaveAttribute(
    "height",
    String(MAP.height),
  )
  expect(MAP).toEqual({ width: 640, height: 372 })
  const { container } = render(<RadarLegend />)
  expect(container).toHaveTextContent(/Precip\s*Light\s*Heavy/)
})

test("has no accessibility violations (#60)", async () => {
  vi.useRealTimers()
  const { container } = panel({ status: "ready", data: cities })
  await expectNoViolations(container)
})

test("keeps two same-named cities apart, each with its own label (#60)", () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {})
  panel({
    status: "ready",
    data: [
      {
        ...cities[1],
        name: "Greenville",
        location: { latitude: 34.85, longitude: -82.4 },
      },
      {
        ...cities[1],
        name: "Greenville",
        location: { latitude: 35.61, longitude: -77.37 },
      },
    ],
  })
  expect(screen.getAllByText("Greenville")).toHaveLength(2)
  expect(error).not.toHaveBeenCalled()
  error.mockRestore()
})
