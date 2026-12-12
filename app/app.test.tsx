import { act, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { App } from "./app"
import { fakeNwsFetch } from "./weather/fixtures"

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(fakeNwsFetch()))
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
  localStorage.clear()
})

const heading = () => screen.getByRole("heading", { level: 1 }).textContent

test("shows the Current Conditions screen for the default place from live data", async () => {
  render(<App />)
  expect(heading()).toBe("Current Conditions")
  expect(await screen.findByText("54°")).toBeInTheDocument()
  expect(screen.getByText("Conditions at Atlanta, GA")).toBeInTheDocument()
  expect(document.querySelector(".logo")).toHaveTextContent("YourLogoHere")
  expect(fetch).toHaveBeenCalledWith(
    "https://api.weather.gov/points/33.7490,-84.3880",
    expect.anything(),
  )
})

test("the arrow keys walk the cycle: local forecast, extended, travel (#47)", async () => {
  render(<App />)
  await screen.findByText("54°")
  await screen.findAllByText(/Atlanta/)
  const step = () =>
    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }))
    })
  // Wait for the forecast and the travel cities, which load beside the conditions.
  await vi.waitFor(() => {
    step()
    expect(heading()).toBe("Local Forecast")
  })
  expect(screen.getByText("* WIND CHILL ADVISORY *")).toBeInTheDocument()
  expect(screen.getByText(/^TODAY\.\.\./)).toBeInTheDocument()
  step()
  expect(screen.getByText(/^TONIGHT\.\.\./)).toBeInTheDocument()
  step()
  step()
  expect(heading()).toBe("Atlanta Extended Forecast")
  await vi.waitFor(() => {
    step()
    expect(heading()).toMatch(/^Travel Forecast For /)
  })
  expect(screen.getByRole("row", { name: /Boston/ })).toBeInTheDocument()
  expect(screen.getByText(/^Humidity: 46%/)).toBeInTheDocument()
})

test("a place chosen in the picker loads there and is kept for the next visit (#47)", async () => {
  const { userEvent } = await import("@testing-library/user-event")
  const user = userEvent.setup()
  vi.stubGlobal(
    "fetch",
    vi.fn((input: RequestInfo | URL, init?: RequestInit) =>
      String(input).includes("geocoding-api")
        ? Promise.resolve(
            new Response(
              JSON.stringify({
                results: [
                  {
                    name: "Portland",
                    admin1: "Oregon",
                    latitude: 45.52,
                    longitude: -122.68,
                  },
                ],
              }),
            ),
          )
        : fakeNwsFetch()(input, init),
    ),
  )
  render(<App />)
  await user.click(screen.getByRole("button", { name: "Change location" }))
  await user.type(screen.getByLabelText("City or ZIP"), "Portland{Enter}")
  await user.click(
    await screen.findByRole("button", { name: "Portland, Oregon" }),
  )
  await vi.waitFor(() => {
    expect(fetch).toHaveBeenCalledWith(
      "https://api.weather.gov/points/45.5200,-122.6800",
      expect.anything(),
    )
  })
  expect(JSON.parse(localStorage.getItem("weather-star:place")!)).toMatchObject(
    { name: "Portland, Oregon" },
  )
})

test("blocked site data still shows the screens (#48)", async () => {
  vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
    throw new DOMException("The operation is insecure.", "SecurityError")
  })
  render(<App />)
  expect(heading()).toBe("Current Conditions")
  expect(await screen.findByText("54°")).toBeInTheDocument()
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
