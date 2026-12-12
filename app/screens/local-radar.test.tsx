import { act, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { expectNoViolations } from "../../test-utils/axe"
import type { RadarCity } from "../radar/cities"
import { RADAR_FRAMES, tilesFor } from "../radar/map"
import { FRAME_MS, LocalRadarPanel } from "./local-radar"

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

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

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

test("loads every radar frame's tiles and shows one at a time, looping (#60)", () => {
  const { container } = panel({ status: "ready", data: [] })
  const frames = container.querySelectorAll(".frame")
  expect(frames).toHaveLength(RADAR_FRAMES.length)
  expect(container.querySelectorAll("img")).toHaveLength(
    RADAR_FRAMES.length * tilesFor(atlanta).length,
  )
  const active = () => [...frames].findIndex(f => f.hasAttribute("data-active"))
  expect(active()).toBe(0)
  act(() => vi.advanceTimersByTime(FRAME_MS))
  expect(active()).toBe(1)
  for (let i = 0; i < 20; i++) act(() => vi.advanceTimersByTime(FRAME_MS))
  expect(active()).toBeGreaterThanOrEqual(0)
})

test("shows the radar while the cities load or fail (#60)", () => {
  const { container, rerender } = panel({ status: "loading" })
  expect(container.querySelectorAll("img").length).toBeGreaterThan(0)
  rerender(
    <LocalRadarPanel
      center={atlanta}
      place="Atlanta"
      cities={{ status: "error", message: "down" }}
    />,
  )
  expect(container.querySelectorAll("img").length).toBeGreaterThan(0)
  expect(screen.queryByRole("listitem")).toBeNull()
})

test("names the map and carries the Light to Heavy legend (#60)", () => {
  panel({ status: "ready", data: cities })
  expect(
    screen.getByRole("figure", { name: "Radar around Atlanta" }),
  ).toHaveTextContent(/Light\s*Heavy/)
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
