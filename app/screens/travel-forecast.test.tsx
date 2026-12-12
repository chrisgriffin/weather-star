import { render, screen, within } from "@testing-library/react"
import { describe, expect, test } from "vitest"

import { expectNoViolations } from "../../test-utils/axe"
import { TRAVEL_CITIES, type TravelCity } from "../weather/nws"
import { TRAVEL_PAGES, TravelForecastPanel } from "./travel-forecast"

const cities: TravelCity[] = TRAVEL_CITIES.map((c, i) => ({
  name: c.name,
  sky: { condition: "clear", night: false },
  low: 30 + i,
  high: 50 + i,
}))
cities[5] = { name: cities[5].name, sky: null, low: null, high: null }

const ready = { status: "ready", data: cities } as const

const rows = () => screen.getAllByRole("row").slice(1)

describe("TravelForecastPanel", () => {
  test("shows the fixed US cities four to a page, each with an icon, a low and a high (#47)", () => {
    const { rerender } = render(<TravelForecastPanel state={ready} page={0} />)
    expect(TRAVEL_PAGES).toBe(3)
    expect(rows()).toHaveLength(4)
    const [newYork] = rows()
    expect(within(newYork).getByRole("rowheader")).toHaveTextContent("New York")
    expect(within(newYork).getByRole("img", { name: "Sunny" })).toBeVisible()
    const cells = within(newYork).getAllByRole("cell")
    expect(cells.map(c => c.textContent)).toEqual(["", "30", "50"])

    rerender(<TravelForecastPanel state={ready} page={2} />)
    expect(
      rows().map(r => within(r).getByRole("rowheader").textContent),
    ).toEqual(["Denver", "Phoenix", "Los Angeles", "Seattle"])
  })

  test("a city whose forecast failed reads N/A", () => {
    render(<TravelForecastPanel state={ready} page={1} />)
    const minneapolis = rows()[1]
    expect(
      within(minneapolis)
        .getAllByRole("cell")
        .map(c => c.textContent),
    ).toEqual(["N/A", "N/A", "N/A"])
  })

  test("says it is loading, then says when the forecast is unavailable", () => {
    const { rerender } = render(
      <TravelForecastPanel state={{ status: "loading" }} page={0} />,
    )
    expect(screen.getByText(/Getting the travel forecast/)).toBeVisible()
    rerender(
      <TravelForecastPanel
        state={{ status: "error", message: "down" }}
        page={0}
      />,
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
      const { container } = render(
        <TravelForecastPanel state={state} page={0} />,
      )
      await expectNoViolations(container)
    },
  )
})
