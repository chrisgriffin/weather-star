import { render, screen, within } from "@testing-library/react"
import { describe, expect, test } from "vitest"

import { expectNoViolations } from "../../test-utils/axe"
import { localForecast } from "../weather/fixtures"
import { ExtendedForecastPanel } from "./extended-forecast"

const ready = { status: "ready", data: localForecast } as const

const reading = (day: HTMLElement, label: string) =>
  within(day).getByText(label).nextElementSibling?.textContent

describe("ExtendedForecastPanel", () => {
  test("shows three days, each with an icon, the short forecast, the low and the high (#47)", () => {
    render(<ExtendedForecastPanel state={ready} />)
    const days = screen.getAllByRole("listitem")
    expect(days.map(d => within(d).getByRole("heading").textContent)).toEqual([
      "SUN",
      "MON",
      "TUE",
    ])
    const [sunday, monday] = days
    expect(sunday).toHaveTextContent("Cloudy then Chance Rain Showers")
    expect(reading(sunday, "Lo")).toBe("41")
    expect(reading(sunday, "Hi")).toBe("60")
    expect(sunday.querySelector("svg")).not.toBeNull()
    expect(monday).toHaveTextContent("Showers And Thunderstorms")
    expect(reading(monday, "Lo")).toBe("54")
    expect(reading(monday, "Hi")).toBe("67")
  })

  test("a missing low or sky reads N/A and draws no icon", () => {
    const [today, , sunday] = localForecast.periods
    render(
      <ExtendedForecastPanel
        state={{
          status: "ready",
          data: {
            ...localForecast,
            periods: [today, { ...sunday, sky: null }],
          },
        }}
      />,
    )
    const [day] = screen.getAllByRole("listitem")
    expect(reading(day, "Lo")).toBe("N/A")
    expect(day.querySelector("svg")).toBeNull()
  })

  test("says it is loading, then says when the forecast is unavailable", () => {
    const { rerender } = render(
      <ExtendedForecastPanel state={{ status: "loading" }} />,
    )
    expect(screen.getByText(/Getting the extended forecast/)).toBeVisible()
    rerender(
      <ExtendedForecastPanel state={{ status: "error", message: "down" }} />,
    )
    expect(screen.getByRole("alert")).toHaveTextContent("Forecast unavailable")
  })

  test.each([
    ["ready", ready],
    ["loading", { status: "loading" }],
    ["error", { status: "error", message: "down" }],
  ] as const)(
    "the %s state has no accessibility violations",
    async (_, state) => {
      const { container } = render(<ExtendedForecastPanel state={state} />)
      await expectNoViolations(container)
    },
  )
})
