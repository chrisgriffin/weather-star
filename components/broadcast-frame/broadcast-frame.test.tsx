import { render, screen } from "@testing-library/react"
import { expect, test } from "vitest"

import { expectNoViolations } from "../../test-utils/axe"
import { BroadcastFrame } from "./broadcast-frame"

test("names the screen in a two-line top-level heading", () => {
  render(
    <BroadcastFrame title="Current" subtitle="Conditions">
      Body
    </BroadcastFrame>,
  )
  const heading = screen.getByRole("heading", {
    level: 1,
    name: "Current Conditions",
  })
  expect(heading).toHaveClass("title")
  expect(heading.children).toHaveLength(2)
})

test("places the logo in the box at the left of the header band", () => {
  render(
    <BroadcastFrame title="Current" logo={<span data-testid="logo" />}>
      Body
    </BroadcastFrame>,
  )
  const box = screen.getByTestId("logo").parentElement
  expect(box).toHaveClass("logo")
  expect(box?.parentElement?.firstElementChild).toBe(box)
})

test("places the clock in the header, the content on the panel and the ticker in the bottom bar", () => {
  render(
    <BroadcastFrame
      data-testid="frame"
      title="Current"
      clock={<span data-testid="clock" />}
      ticker={<span data-testid="ticker" />}
    >
      <p>Body</p>
    </BroadcastFrame>,
  )
  expect(screen.getByTestId("frame")).toHaveClass("frame")
  expect(screen.getByTestId("clock").parentElement).toHaveClass("clock")
  expect(screen.getByText("Body").parentElement).toHaveClass("panel")
  expect(screen.getByTestId("ticker").parentElement).toHaveClass("ticker")
})

test("bleed runs the content edge to edge, with no panel around it (#62)", () => {
  const { rerender } = render(
    <BroadcastFrame title="Local">
      <p>Map</p>
    </BroadcastFrame>,
  )
  const panel = () => screen.getByText("Map").parentElement!
  expect(panel()).not.toHaveAttribute("data-bleed")
  rerender(
    <BroadcastFrame title="Local" bleed>
      <p>Map</p>
    </BroadcastFrame>,
  )
  expect(panel()).toHaveClass("panel")
  expect(panel()).toHaveAttribute("data-bleed")
})

test("the radar tone drops the bar, and the forecast tone keeps it (#66)", () => {
  const { rerender } = render(
    <BroadcastFrame data-testid="frame" title="Local" ticker="Ads">
      <p>Map</p>
    </BroadcastFrame>,
  )
  expect(screen.getByTestId("frame")).toHaveAttribute("data-tone", "forecast")
  expect(screen.getByText("Ads")).toHaveClass("ticker")
  rerender(
    <BroadcastFrame data-testid="frame" title="Local" ticker="Ads" tone="radar">
      <p>Map</p>
    </BroadcastFrame>,
  )
  expect(screen.getByTestId("frame")).toHaveAttribute("data-tone", "radar")
  expect(screen.queryByText("Ads")).toBeNull()
})

test("lead marks the title's first line as a place's name (#66)", () => {
  const { rerender } = render(
    <BroadcastFrame title="Atlanta" subtitle="Extended Forecast">
      Body
    </BroadcastFrame>,
  )
  const title = () => screen.getByRole("heading", { level: 1 })
  expect(title()).not.toHaveAttribute("data-lead")
  rerender(
    <BroadcastFrame title="Atlanta" subtitle="Extended Forecast" lead>
      Body
    </BroadcastFrame>,
  )
  expect(title()).toHaveAttribute("data-lead")
})

test("a one-line title reads as that line alone", () => {
  render(<BroadcastFrame title="Almanac">Body</BroadcastFrame>)
  expect(
    screen.getByRole("heading", { level: 1, name: "Almanac" }),
  ).toBeInTheDocument()
})

test.each([
  ["a two-line title with a clock and a ticker", "Conditions", true, false],
  ["a one-line title and nothing else", undefined, false, false],
  ["content bled edge to edge", "Radar", true, true],
  ["the radar tone", "Radar", true, true, "radar"],
  [
    "a place's name leading the title",
    "Forecast",
    true,
    false,
    undefined,
    true,
  ],
] as const)(
  "%s has no accessibility violations",
  async (_, subtitle, full, bleed, tone?: "radar", lead?: boolean) => {
    const { container } = render(
      <BroadcastFrame
        title="Current"
        subtitle={subtitle}
        logo={full ? "Your logo here" : undefined}
        clock={full ? "10:32 AM" : undefined}
        ticker={full ? "Conditions at Atlanta, GA" : undefined}
        bleed={bleed}
        tone={tone}
        lead={lead}
      >
        Body
      </BroadcastFrame>,
    )
    await expectNoViolations(container)
  },
)
