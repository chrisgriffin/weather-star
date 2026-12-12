import { act, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { ADS } from "./ads"
import { conditionLines, crawlMs, LINE_MS, STILL_AD_MS, Ticker } from "./ticker"
import { currentConditions } from "./weather/fixtures"

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))

test("reads the conditions in the broadcasts' words (#52)", () => {
  expect(conditionLines(currentConditions)).toEqual([
    "Conditions at Atlanta, GA",
    "Partly Cloudy",
    "Temp: 54°F   Wind Chill: 51°F",
    "Humidity: 46%   Dewpoint: 34°F",
    "Barometric Pressure: 30.10 F",
    "Wind: WNW 9 MPH",
    "Visib: 10 mi.   Ceiling: 8,000 ft.",
  ])
})

test("leaves out a line with no reading, and says calm and gusts (#52)", () => {
  const lines = conditionLines({
    ...currentConditions,
    description: null,
    sky: null,
    temperature: null,
    humidity: null,
    pressure: null,
    windGust: 20,
    visibility: null,
    ceiling: "unlimited",
  })
  expect(lines).toEqual([
    "Conditions at Atlanta, GA",
    "Dewpoint: 34°F",
    "Wind: WNW 9 MPH   Gusts to 20",
    "Ceiling: Unlimited",
  ])
  expect(conditionLines({ ...currentConditions, windSpeed: 0 })).toContain(
    "Wind: Calm",
  )
})

test("steps through the lines, crawls an ad, then the lines and the next ad (#52)", () => {
  const ads = ["First ad 555-0101", "Second ad 555-0102"]
  const { container } = render(<Ticker lines={["One", "Two"]} ads={ads} />)
  expect(container).toHaveTextContent("One")
  wait(LINE_MS)
  expect(container).toHaveTextContent("Two")
  wait(LINE_MS)
  const crawl = screen.getByText(ads[0])
  expect(crawl).toHaveClass("crawl")
  expect(crawl.style.animationDuration).toBe(`${crawlMs(ads[0])}ms`)
  wait(crawlMs(ads[0]))
  expect(container).toHaveTextContent("One")
  wait(LINE_MS)
  wait(LINE_MS)
  expect(screen.getByText(ads[1])).toHaveClass("crawl")
  wait(crawlMs(ads[1]))
  wait(LINE_MS)
  wait(LINE_MS)
  expect(screen.getByText(ads[0])).toBeInTheDocument()
})

test("with no conditions, the ads run one after another (#52)", () => {
  render(<Ticker lines={[]} />)
  expect(screen.getByText(ADS[0])).toBeInTheDocument()
  wait(crawlMs(ADS[0]))
  expect(screen.getByText(ADS[1])).toBeInTheDocument()
})

test("holds an ad still when reduced motion is asked for (#52)", () => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query === "(prefers-reduced-motion: reduce)",
  }))
  render(<Ticker lines={[]} ads={["Still ad 555-0101", "Next ad 555-0102"]} />)
  expect(screen.getByText("Still ad 555-0101")).toHaveClass("line")
  wait(STILL_AD_MS - 1)
  expect(screen.getByText("Still ad 555-0101")).toBeInTheDocument()
  wait(1)
  expect(screen.getByText("Next ad 555-0102")).toBeInTheDocument()
})

test("keeps its place when the lines are replaced with fresh ones (#52)", () => {
  const { container, rerender } = render(<Ticker lines={["One", "Two"]} />)
  wait(LINE_MS)
  rerender(<Ticker lines={["Uno", "Dos"]} />)
  expect(container).toHaveTextContent("Dos")
})

test("has no accessibility violations (#52)", async () => {
  vi.useRealTimers()
  const { container } = render(<Ticker lines={["One"]} />)
  await expectNoViolations(container)
})
