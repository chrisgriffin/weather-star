import { render, screen } from "@testing-library/react"
import { expect, test } from "vitest"

import { expectNoViolations } from "../../test-utils/axe"
import type { Period } from "../weather/forecast"
import { LocalForecastPanel } from "./local-forecast"

const tonight: Period = {
  name: "Tonight",
  startTime: "2026-12-12T18:00:00-05:00",
  isDaytime: false,
  temperature: 41,
  shortForecast: "Mostly Cloudy",
  detailedForecast: "Mostly cloudy, with a low around 41.",
  sky: null,
}

test("sets the period's words in capitals after its name (#47)", () => {
  render(<LocalForecastPanel period={tonight} />)
  expect(
    screen.getByText("TONIGHT...MOSTLY CLOUDY, WITH A LOW AROUND 41."),
  ).toBeInTheDocument()
})

test("heads the page with each active alert, starred (#47)", () => {
  render(
    <LocalForecastPanel period={tonight} alerts={["Wind Chill Advisory"]} />,
  )
  expect(screen.getByText("* WIND CHILL ADVISORY *")).toHaveClass("alert")
})

test("has no accessibility violations", async () => {
  const { container } = render(
    <LocalForecastPanel period={tonight} alerts={["Wind Chill Advisory"]} />,
  )
  await expectNoViolations(container)
})
