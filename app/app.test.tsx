import { render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { App } from "./app"
import { fakeNwsFetch } from "./weather/fixtures"

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(fakeNwsFetch()))
})

afterEach(() => {
  vi.unstubAllGlobals()
})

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
