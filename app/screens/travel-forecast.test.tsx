import { render, screen, within } from "@testing-library/react"
import { expect, test } from "vitest"

import { expectNoViolations } from "../../test-utils/axe"
import type { TravelCity } from "../weather/forecast"
import { TravelForecastPanel } from "./travel-forecast"

const cities: TravelCity[] = [
  {
    name: "Boston",
    sky: { condition: "snow", night: false },
    high: 31,
    low: 18,
  },
  { name: "Denver", sky: null, high: null, low: 22 },
]

test("a row per city: its name, its sky, its low and its high (#47)", () => {
  render(<TravelForecastPanel cities={cities} />)
  const boston = screen.getByRole("row", { name: /Boston/ })
  expect(within(boston).getByRole("img", { name: "Snow" })).toBeInTheDocument()
  expect(
    within(boston)
      .getAllByRole("cell")
      .map(c => c.textContent),
  ).toEqual(["", "18", "31"])
  const denver = screen.getByRole("row", { name: /Denver/ })
  expect(
    within(denver)
      .getAllByRole("cell")
      .map(c => c.textContent),
  ).toEqual(["", "22", "--"])
  expect(screen.getByRole("columnheader", { name: "Low" })).toBeInTheDocument()
})

test("has no accessibility violations", async () => {
  const { container } = render(<TravelForecastPanel cities={cities} />)
  await expectNoViolations(container)
})

test("in metric, the lows and highs are °C (#94)", () => {
  render(<TravelForecastPanel cities={cities} units="metric" />)
  const boston = screen.getByRole("row", { name: /Boston/ })
  expect(
    within(boston)
      .getAllByRole("cell")
      .map(c => c.textContent),
  ).toEqual(["", "-8", "-1"])
})
