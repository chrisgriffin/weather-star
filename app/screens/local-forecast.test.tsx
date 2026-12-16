import { render, screen } from "@testing-library/react"
import { expect, test } from "vitest"

import { expectNoViolations } from "../../test-utils/axe"
import type { Period } from "../weather/forecast"
import {
  columnsFor,
  LINE_COLUMNS,
  LocalForecastPanel,
  PAGE_LINES,
  forecastPages,
} from "./local-forecast"

const tonight: Period = {
  name: "Tonight",
  startTime: "2026-12-12T18:00:00-05:00",
  isDaytime: false,
  temperature: 41,
  shortForecast: "Mostly Cloudy",
  detailedForecast: "Mostly cloudy, with a low around 41.",
  sky: null,
}

const long: Period = {
  ...tonight,
  detailedForecast:
    "A chance of rain showers after 2pm. Cloudy, with a high near 60. East wind around 10 mph, with gusts as high as 25 mph. Chance of precipitation is 40%. New rainfall amounts between a tenth and quarter of an inch possible. Winds could gust higher in thunderstorms.",
}

const text = (pages: ReturnType<typeof forecastPages>) =>
  pages
    .flat()
    .filter(line => !line.alert && line.text)
    .map(line => line.text)
    .join(" ")

test("sets the period's words in capitals after its name, 32 characters to a line (#47, #66)", () => {
  const pages = forecastPages(tonight)
  expect(pages).toEqual([
    [
      { alert: false, text: "TONIGHT...MOSTLY CLOUDY, WITH A" },
      { alert: false, text: "LOW AROUND 41." },
    ],
  ])
  render(<LocalForecastPanel lines={pages[0]} />)
  expect(screen.getByText("TONIGHT...MOSTLY CLOUDY, WITH A")).toHaveClass(
    "line",
  )
})

test("a long forecast runs onto further pages of seven lines, none of it cut off (#66)", () => {
  const pages = forecastPages(long)
  expect(pages.length).toBeGreaterThan(1)
  for (const page of pages) {
    expect(page.length).toBeLessThanOrEqual(PAGE_LINES)
    for (const line of page)
      expect(line.text.length).toBeLessThanOrEqual(LINE_COLUMNS)
  }
  expect(text(pages)).toBe(`TONIGHT...${long.detailedForecast.toUpperCase()}`)
})

test("heads the first page with each active alert, a star at each end (#47)", () => {
  const [first] = forecastPages(tonight, ["Wind Chill Advisory"])
  expect(first.slice(0, 2)).toEqual([
    { alert: true, text: "WIND CHILL ADVISORY" },
    { alert: false, text: "" },
  ])
  render(<LocalForecastPanel lines={first} />)
  const alert = screen.getByText("WIND CHILL ADVISORY").parentElement
  expect(alert).toHaveClass("alert")
  expect(alert).toHaveTextContent("*WIND CHILL ADVISORY*")
})

test("no page opens on a blank line (#66)", () => {
  const alerts = ["One", "Two", "Three", "Four"]
  for (const page of forecastPages(long, alerts))
    expect(page[0].text).not.toBe("")
})

test("has no accessibility violations", async () => {
  const { container } = render(
    <LocalForecastPanel
      lines={forecastPages(tonight, ["Wind Chill Advisory"])[0]}
    />,
  )
  await expectNoViolations(container)
})

test("a wider screen sets more to a line, one per character's width (#112)", () => {
  expect(columnsFor(640)).toBe(LINE_COLUMNS)
  expect(columnsFor(853)).toBe(LINE_COLUMNS + 14)
  const [narrow] = forecastPages(tonight)
  const [wide] = forecastPages(tonight, [], columnsFor(853))
  expect(wide.length).toBeLessThan(narrow.length)
  for (const line of wide) expect(line.text.length).toBeLessThanOrEqual(46)
  expect(wide.some(line => line.text.length > LINE_COLUMNS)).toBe(true)
})
