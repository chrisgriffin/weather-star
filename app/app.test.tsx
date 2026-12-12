import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { App } from "./app"
import { fakeNwsFetch } from "./weather/fixtures"

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(fakeNwsFetch()))
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
  localStorage.clear()
})

const title = () =>
  screen.getByRole("heading", { level: 1 }).textContent?.replace(/\s+/g, " ")

const press = (key: string) => fireEvent.keyDown(window, { key })

test("shows the Current Conditions screen for the default place from live data", async () => {
  render(<App />)
  expect(
    screen.getByRole("heading", { level: 1, name: "Current Conditions" }),
  ).toBeInTheDocument()
  expect(await screen.findByText("54°")).toBeInTheDocument()
  expect(screen.getByText("Atlanta, GA")).toBeInTheDocument()
  expect(screen.getByText("Conditions at Atlanta, GA")).toBeInTheDocument()
  expect(document.querySelector(".logo")).toHaveTextContent("YourLogoHere")
  expect(fetch).toHaveBeenCalledWith(
    "https://api.weather.gov/points/33.7490,-84.3880",
    expect.anything(),
  )
})

test("a failed fetch says so on the panel", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(fakeNwsFetch({ point: new Response("{}", { status: 500 }) })),
  )
  render(<App />)
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Conditions unavailable",
  )
})

test("has no accessibility violations once the conditions load", async () => {
  const { container } = render(<App />)
  await screen.findByText("54°")
  await expectNoViolations(container)
})

test("cycles the screens about every ten seconds, and wraps (#47)", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  render(<App />)
  // Wait for the forecast, so the Local Forecast has its three pages.
  await screen.findByText("54°")
  await act(() => vi.advanceTimersByTimeAsync(0))
  const seen = [title()]
  for (let i = 0; i < 8; i++) {
    await act(() => vi.advanceTimersByTimeAsync(10_000))
    seen.push(title())
  }
  expect(seen).toEqual([
    "Current Conditions",
    "Local Forecast",
    "Local Forecast",
    "Local Forecast",
    "Extended Forecast",
    "Travel Forecast",
    "Travel Forecast",
    "Travel Forecast",
    "Current Conditions",
  ])
})

test("the arrow keys step through the screens, but not while typing", async () => {
  const user = userEvent.setup()
  render(<App />)
  await screen.findByText("54°")
  press("ArrowRight")
  expect(title()).toBe("Local Forecast")
  expect(await screen.findByText("WIND ADVISORY")).toBeInTheDocument()
  press("ArrowLeft")
  press("ArrowLeft")
  expect(title()).toBe("Travel Forecast")

  await user.click(screen.getByRole("button", { name: "Change location" }))
  const field = screen.getByLabelText("City or ZIP")
  fireEvent.keyDown(field, { key: "ArrowRight" })
  expect(title()).toBe("Travel Forecast")
})

test("a chosen place moves the screens there and is kept for the next visit", async () => {
  const nws = fakeNwsFetch()
  const fetchSpy = vi.fn<typeof fetch>(async (input, init) =>
    String(input).startsWith("https://geocoding-api.open-meteo.com/")
      ? Response.json({
          results: [
            {
              name: "Denver",
              admin1: "Colorado",
              latitude: 39.7392,
              longitude: -104.9903,
            },
          ],
        })
      : nws(input, init),
  )
  vi.stubGlobal("fetch", fetchSpy)
  const user = userEvent.setup()
  const { unmount } = render(<App />)
  await screen.findByText("54°")

  await user.click(screen.getByRole("button", { name: "Change location" }))
  await user.type(screen.getByLabelText("City or ZIP"), "80202{Enter}")
  await user.click(
    await screen.findByRole("button", { name: "Denver, Colorado" }),
  )
  expect(fetchSpy).toHaveBeenCalledWith(
    "https://api.weather.gov/points/39.7392,-104.9903",
    expect.anything(),
  )

  unmount()
  fetchSpy.mockClear()
  render(<App />)
  await screen.findByText("54°")
  const points = fetchSpy.mock.calls
    .map(([url]) => String(url))
    .filter(url => url.includes("/points/"))
  expect(points).toContain("https://api.weather.gov/points/39.7392,-104.9903")
  expect(points).not.toContain(
    "https://api.weather.gov/points/33.7490,-84.3880",
  )
})
