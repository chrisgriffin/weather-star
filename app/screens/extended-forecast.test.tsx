import { render, screen, within } from "@testing-library/react"
import { expect, test } from "vitest"

import { expectNoViolations } from "../../test-utils/axe"
import type { ForecastDay } from "../weather/forecast"
import { ExtendedForecastPanel } from "./extended-forecast"

const days: ForecastDay[] = [
  {
    name: "SUN",
    sky: { condition: "rain", night: false },
    shortForecast: "Chance Rain Showers",
    high: 60,
    low: 54,
  },
  {
    name: "MON",
    sky: { condition: "clear", night: false },
    shortForecast: "Sunny",
    high: 48,
    low: 30,
  },
  {
    name: "TUE",
    sky: null,
    shortForecast: "Snow Likely",
    high: 45,
    low: null,
  },
]

test("three days, each with its words, an icon, a low and a high (#47)", () => {
  const { container } = render(<ExtendedForecastPanel days={days} />)
  const items = screen.getAllByRole("listitem")
  expect(items).toHaveLength(3)
  const sunday = within(items[0])
  expect(sunday.getByText("SUN")).toHaveClass("name")
  expect(sunday.getByText("Chance Rain Showers")).toBeInTheDocument()
  expect(sunday.getByText("Lo").nextElementSibling).toHaveTextContent("54")
  expect(sunday.getByText("Hi").nextElementSibling).toHaveTextContent("60")
  expect(container.querySelectorAll("svg")).toHaveLength(2)
  expect(within(items[2]).getByText("Lo").nextElementSibling).toHaveTextContent(
    "--",
  )
})

test("has no accessibility violations", async () => {
  const { container } = render(<ExtendedForecastPanel days={days} />)
  await expectNoViolations(container)
})

test("words that fit two lines of ten are set large, longer ones small so none are cut (#66)", () => {
  render(
    <ExtendedForecastPanel
      days={[
        { ...days[1], shortForecast: "Partly Cloudy" },
        { ...days[0], shortForecast: "Showers And Thunderstorms Likely" },
        { ...days[2], shortForecast: "Thunderstorms" },
      ]}
    />,
  )
  expect(screen.getByText("Partly Cloudy")).not.toHaveAttribute("data-size")
  expect(screen.getByText("Showers And Thunderstorms Likely")).toHaveAttribute(
    "data-size",
    "small",
  )
  expect(screen.getByText("Thunderstorms")).toHaveAttribute(
    "data-size",
    "small",
  )
})

test("words too long for three small lines are set smaller still, whole (#66)", () => {
  const long = "Chance Showers And Thunderstorms then Mostly Sunny"
  const longest =
    "Slight Chance Rain Showers then Chance Showers And Thunderstorms"
  render(
    <ExtendedForecastPanel
      days={[
        { ...days[0], shortForecast: long },
        { ...days[1], shortForecast: longest },
        { ...days[2], shortForecast: "Mostly Sunny" },
      ]}
    />,
  )
  expect(screen.getByText(long)).toHaveAttribute("data-size", "smaller")
  expect(screen.getByText(longest)).toHaveAttribute("data-size", "smaller")
  expect(screen.getByText("Mostly Sunny")).not.toHaveAttribute("data-size")
})

test("in metric, the lows and highs are °C (#94)", () => {
  render(<ExtendedForecastPanel days={days} units="metric" />)
  const sunday = within(screen.getAllByRole("listitem")[0])
  expect(sunday.getByText("Lo").nextElementSibling).toHaveTextContent("12")
  expect(sunday.getByText("Hi").nextElementSibling).toHaveTextContent("16")
})
