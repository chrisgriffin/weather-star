import { render, screen } from "@testing-library/react"
import { describe, expect, test } from "vitest"

import { expectNoViolations } from "../../test-utils/axe"
import { localForecast } from "../weather/fixtures"
import type { LocalForecast } from "../weather/nws"
import { LocalForecastPanel, localForecastPages } from "./local-forecast"

const ready = (overrides: Partial<LocalForecast> = {}) =>
  ({ status: "ready", data: { ...localForecast, ...overrides } }) as const

describe("LocalForecastPanel", () => {
  test("shows one period a page, in capitals, headed by the active alert (#47)", () => {
    const { rerender } = render(<LocalForecastPanel state={ready()} page={0} />)
    expect(screen.getByText("WIND ADVISORY")).toBeInTheDocument()
    expect(
      screen.getByText(
        "TODAY...PARTLY SUNNY, WITH A HIGH NEAR 57. SOUTHEAST WIND 0 TO 10 MPH.",
      ),
    ).toBeInTheDocument()
    rerender(<LocalForecastPanel state={ready()} page={1} />)
    expect(
      screen.getByText("TONIGHT...MOSTLY CLOUDY, WITH A LOW AROUND 41."),
    ).toBeInTheDocument()
    expect(screen.getByText("WIND ADVISORY")).toBeInTheDocument()
  })

  test("every alert in effect heads the page, and none leaves no heading", () => {
    const { rerender } = render(
      <LocalForecastPanel
        state={ready({ alerts: ["Winter Storm Warning", "Wind Advisory"] })}
        page={0}
      />,
    )
    expect(
      screen.getByText("WINTER STORM WARNING · WIND ADVISORY"),
    ).toBeInTheDocument()
    rerender(<LocalForecastPanel state={ready({ alerts: [] })} page={0} />)
    expect(screen.queryByText(/ADVISORY|WARNING/)).toBeNull()
  })

  test("shows the next three periods, and one page while loading", () => {
    expect(localForecastPages(ready())).toBe(3)
    expect(
      localForecastPages(ready({ periods: localForecast.periods.slice(0, 2) })),
    ).toBe(2)
    expect(localForecastPages({ status: "loading" })).toBe(1)
  })

  test("says it is loading, then says when the forecast is unavailable", () => {
    const { rerender } = render(
      <LocalForecastPanel state={{ status: "loading" }} page={0} />,
    )
    expect(screen.getByText(/Getting the local forecast/)).toBeVisible()
    rerender(
      <LocalForecastPanel
        state={{ status: "error", message: "The service answered 503" }}
        page={0}
      />,
    )
    expect(screen.getByRole("alert")).toHaveTextContent("Forecast unavailable")
  })

  test.each([
    ["ready", ready()],
    ["loading", { status: "loading" }],
    ["error", { status: "error", message: "down" }],
  ] as const)(
    "the %s state has no accessibility violations",
    async (_, state) => {
      const { container } = render(
        <LocalForecastPanel state={state} page={0} />,
      )
      await expectNoViolations(container)
    },
  )
})
