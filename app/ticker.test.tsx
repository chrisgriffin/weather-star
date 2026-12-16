import { act, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { ADS } from "./ads"
import {
  BAR_INSET_PX,
  CHAR_PX,
  conditionLines,
  crawlMs,
  LINE_MS,
  STILL_CHARS,
  STILL_PAGE_MS,
  stillPages,
  Ticker,
  TYPE_MS,
  useTickerState,
} from "./ticker"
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

/** A reduced-motion setting the test can flip, as a browser's would. */
const stubReducedMotion = (reduce: boolean) => {
  const listeners = new Set<() => void>()
  const query = {
    matches: reduce,
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  }
  vi.stubGlobal("matchMedia", (q: string) =>
    q === "(prefers-reduced-motion: reduce)" ? query : { matches: false },
  )
  return (next: boolean) => {
    query.matches = next
    act(() => listeners.forEach(fn => fn()))
  }
}

test("cuts every ad into pages that fit the bar, words whole (#53)", () => {
  for (const ad of ADS) {
    const pages = stillPages(ad)
    for (const page of pages)
      expect(page.length).toBeLessThanOrEqual(STILL_CHARS)
    expect(pages.join("").replace(/\s/g, "")).toBe(ad.replace(/\s/g, ""))
    for (const word of ad.match(/[^\s.]+(?:\.[^\s.]+)*/g) ?? [])
      if (word.length <= STILL_CHARS)
        expect(pages.some(page => page.includes(word))).toBe(true)
  }
  expect(stillPages("x".repeat(STILL_CHARS + 5))).toEqual([
    "x".repeat(STILL_CHARS),
    "xxxxx",
  ])
})

/** What the bar shows a sighted viewer: the typed letters, not the whole line. */
const shown = (container: HTMLElement) =>
  container.querySelector("[aria-hidden]")?.textContent

test("types each condition line out left to right, then holds it, then the next (#56)", () => {
  const { container } = render(
    <Ticker mode="conditions" lines={["Clear", "Temp: 54°F"]} />,
  )
  expect(shown(container)).toBe("")
  wait(TYPE_MS)
  expect(shown(container)).toBe("C")
  wait(TYPE_MS)
  wait(TYPE_MS)
  expect(shown(container)).toBe("Cle")
  wait(TYPE_MS)
  wait(TYPE_MS)
  expect(shown(container)).toBe("Clear")
  wait(LINE_MS - 1)
  expect(shown(container)).toBe("Clear")
  wait(1)
  expect(shown(container)).toBe("")
  wait(TYPE_MS)
  expect(shown(container)).toBe("T")
  // No cursor: only the line's own letters are drawn.
  expect(container.textContent).not.toMatch(/[_|█▌]/)
})

test("a screen reader gets the whole line while it types (#56)", () => {
  render(<Ticker mode="conditions" lines={["Clear"]} />)
  expect(screen.getByText("Clear")).toHaveClass("hidden")
})

test("loops the ads right to left without a break on the other screens (#56)", () => {
  const ads = ["First ad 555-0101", "Second ad 555-0102"]
  const { container } = render(
    <Ticker mode="ads" lines={["Clear"]} ads={ads} />,
  )
  const crawl = container.querySelector(".crawl") as HTMLElement
  expect(crawl.textContent).toMatch(/^First ad 555-0101\s+Second ad 555-0102$/)
  expect(crawl.style.animationDuration).toBe(`${crawlMs(crawl.textContent!)}ms`)
  expect(container).not.toHaveTextContent("Clear")
  wait(60_000)
  expect(container.querySelector(".crawl")).toBe(crawl)
})

test("runs the ads on Current Conditions until the conditions load (#56)", () => {
  const { container } = render(<Ticker mode="conditions" lines={[]} />)
  expect(container.querySelector(".crawl")).toHaveTextContent(ADS[0])
})

test("under reduced motion a line appears whole and the ads page still (#56)", () => {
  stubReducedMotion(true)
  const { container, unmount } = render(
    <Ticker mode="conditions" lines={["Temp: 54°F"]} />,
  )
  expect(shown(container)).toBe("Temp: 54°F")
  unmount()
  render(
    <Ticker
      mode="ads"
      lines={[]}
      ads={["Still ad 555-0101", "Next ad 555-0102"]}
    />,
  )
  expect(screen.getByText("Still ad 555-0101")).toHaveClass("line")
  wait(STILL_PAGE_MS)
  expect(screen.getByText("Next ad 555-0102")).toHaveClass("line")
})

test("pages a long still ad through the bar, name and number included (#53)", () => {
  stubReducedMotion(true)
  const ad = ADS[1]
  const pages = stillPages(ad)
  expect(pages.length).toBeGreaterThan(1)
  render(<Ticker mode="ads" lines={[]} ads={[ad, "Next ad 555-0102"]} />)
  const seen: string[] = []
  for (const page of pages) {
    expect(screen.getByText(page)).toHaveClass("line")
    seen.push(page)
    wait(STILL_PAGE_MS)
  }
  expect(seen.join(" ")).toContain("NORTHSTAR HEATING & AIR 555-0187")
  expect(screen.getByText("Next ad 555-0102")).toBeInTheDocument()
})

test("follows the reduced-motion setting as it changes (#53)", () => {
  const setReduce = stubReducedMotion(false)
  const { container } = render(
    <Ticker
      mode="ads"
      lines={[]}
      ads={["First ad 555-0101", "Second ad 555-0102"]}
    />,
  )
  expect(container.querySelector(".crawl")).not.toBeNull()
  setReduce(true)
  expect(screen.getByText("First ad 555-0101")).toHaveClass("line")
  setReduce(false)
  expect(container.querySelector(".crawl")).not.toBeNull()
})

test("keeps its place when the lines are replaced with fresh ones (#52)", () => {
  const { container, rerender } = render(
    <Ticker mode="conditions" lines={["One", "Two"]} />,
  )
  for (let i = 0; i < "One".length; i++) wait(TYPE_MS)
  wait(LINE_MS)
  rerender(<Ticker mode="conditions" lines={["Uno", "Dos"]} />)
  expect(screen.getByText("Dos")).toHaveClass("hidden")
  expect(container).not.toHaveTextContent("Uno")
})

test("has no accessibility violations, typing or crawling (#52)", async () => {
  vi.useRealTimers()
  const { container } = render(
    <>
      <Ticker mode="conditions" lines={["One"]} />
      <Ticker mode="ads" lines={[]} />
    </>,
  )
  await expectNoViolations(container)
})

test("picks the condition lines up where it left them after the ads (#56)", () => {
  const lines = ["One", "Two", "Three"]
  const { container, rerender } = render(
    <Ticker mode="conditions" lines={lines} />,
  )
  for (let i = 0; i < "One".length; i++) wait(TYPE_MS)
  wait(LINE_MS)
  wait(TYPE_MS)
  expect(shown(container)).toBe("T")
  rerender(<Ticker mode="ads" lines={lines} />)
  wait(30_000)
  rerender(<Ticker mode="conditions" lines={lines} />)
  expect(shown(container)).toBe("T")
  for (let i = 1; i < "Two".length; i++) wait(TYPE_MS)
  wait(LINE_MS)
  expect(screen.getByText("Three")).toHaveClass("hidden")
})

test("the marquee picks up where it left off, not off the right edge (#56)", () => {
  const ads = ["First ad 555-0101", "Second ad 555-0102"]
  const { container, rerender } = render(
    <Ticker mode="ads" lines={["Clear"]} ads={ads} />,
  )
  const crawl = () => container.querySelector(".crawl") as HTMLElement
  const duration = crawlMs(crawl().textContent!)
  expect(crawl().style.animationDelay).toMatch(/^-?0ms$/)
  wait(5_000)
  rerender(<Ticker mode="conditions" lines={["Clear"]} ads={ads} />)
  wait(10_000)
  rerender(<Ticker mode="ads" lines={["Clear"]} ads={ads} />)
  expect(crawl().style.animationDelay).toBe("-5000ms")
  wait(duration)
  rerender(<Ticker mode="conditions" lines={["Clear"]} ads={ads} />)
  rerender(<Ticker mode="ads" lines={["Clear"]} ads={ads} />)
  expect(crawl().style.animationDelay).toBe("-5000ms")
})

test("a still ad pages on from where it left off after the conditions (#56)", () => {
  stubReducedMotion(true)
  const ads = ["Still ad 555-0101", "Next ad 555-0102"]
  const { rerender } = render(<Ticker mode="ads" lines={["Clear"]} ads={ads} />)
  wait(STILL_PAGE_MS)
  expect(screen.getByText("Next ad 555-0102")).toBeInTheDocument()
  rerender(<Ticker mode="conditions" lines={["Clear"]} ads={ads} />)
  rerender(<Ticker mode="ads" lines={["Clear"]} ads={ads} />)
  expect(screen.getByText("Next ad 555-0102")).toBeInTheDocument()
})

test("a still page fits the bar's 36px text, inside its inset (#66)", () => {
  // VT323 at 36px is 15px a character; the bar insets its text 72px a side.
  expect(CHAR_PX).toBe(15)
  expect(BAR_INSET_PX).toBe(72)
  expect(STILL_CHARS * CHAR_PX).toBeLessThan(640 - 2 * BAR_INSET_PX)
  expect(crawlMs("x".repeat(10))).toBe(((10 * 15 + 640) / 100) * 1000)
  // A wider bar crawls farther at the same speed (#112).
  expect(crawlMs("x".repeat(10), 853)).toBe(((10 * 15 + 853) / 100) * 1000)
})

/** The frame's owner: holds the bar's place, and shows the bar or not. */
function Host({
  shown: bar,
  ...props
}: {
  shown: boolean
  mode: "conditions" | "ads"
  lines: readonly string[]
  ads?: readonly string[]
}) {
  const state = useTickerState()
  return bar ? <Ticker {...props} state={state} /> : null
}

test("held state resumes the bar where it stood after a screen with no bar (#66)", () => {
  const lines = ["One", "Two", "Three"]
  const { container, rerender } = render(
    <Host shown mode="conditions" lines={lines} />,
  )
  for (let i = 0; i < 3; i++) wait(TYPE_MS)
  wait(LINE_MS)
  wait(TYPE_MS)
  expect(shown(container)).toBe("T")
  rerender(<Host shown={false} mode="conditions" lines={lines} />)
  expect(container.textContent).toBe("")
  rerender(<Host shown mode="conditions" lines={lines} />)
  expect(shown(container)).toBe("T")
  for (let i = 0; i < 2; i++) wait(TYPE_MS)
  expect(shown(container)).toBe("Two")
  wait(LINE_MS)
  expect(shown(container)).toBe("")
  for (let i = 0; i < 5; i++) wait(TYPE_MS)
  expect(shown(container)).toBe("Three")
})

test("held state resumes still ads on the page they stood at (#66)", () => {
  stubReducedMotion(true)
  const ads = ["First ad 555-0101", "Second ad 555-0102"]
  const { rerender } = render(<Host shown mode="ads" lines={[]} ads={ads} />)
  wait(STILL_PAGE_MS)
  expect(screen.getByText("Second ad 555-0102")).toBeInTheDocument()
  rerender(<Host shown={false} mode="ads" lines={[]} ads={ads} />)
  rerender(<Host shown mode="ads" lines={[]} ads={ads} />)
  expect(screen.getByText("Second ad 555-0102")).toBeInTheDocument()
})

test("in metric, the bar's lines read °C, hPa, KM/H, km and m (#94)", () => {
  expect(conditionLines(currentConditions, "metric")).toEqual([
    "Conditions at Atlanta, GA",
    "Partly Cloudy",
    "Temp: 12°C   Wind Chill: 11°C",
    "Humidity: 46%   Dewpoint: 1°C",
    "Barometric Pressure: 1019 F",
    // The station's 14.8 km/h, not 9 mph converted back to 14 (#94).
    "Wind: WNW 15 KM/H",
    "Visib: 16 km   Ceiling: 2,440 m",
  ])
})
