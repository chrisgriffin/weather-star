import { render, screen } from "@testing-library/react"
import { describe, expect, test } from "vitest"

import { expectNoViolations } from "../../test-utils/axe"
import { currentConditions } from "../weather/fixtures"
import { CurrentConditionsPanel } from "./current-conditions"

const ready = (overrides = {}) =>
  ({
    status: "ready",
    data: { ...currentConditions, ...overrides },
  }) as const

const reading = (label: string) =>
  screen.getByText(`${label}:`).nextElementSibling?.textContent

describe("CurrentConditionsPanel", () => {
  test("shows the observation the way the screen reads it", () => {
    render(<CurrentConditionsPanel state={ready()} />)
    expect(screen.getByText("54°")).toHaveClass("temperature")
    expect(screen.getByText("Partly Cloudy")).toBeInTheDocument()
    expect(screen.getByText("Wind: WNW 9")).toBeInTheDocument()
    expect(screen.getByText("Atlanta, GA")).toHaveClass("place")
    expect(reading("Humidity")).toBe("46%")
    expect(reading("Dewpoint")).toBe("34°")
    expect(reading("Ceiling")).toBe("8,000 ft.")
    expect(reading("Visibility")).toBe("10 mi.")
    expect(reading("Pressure")).toBe("30.10↓")
    expect(reading("Wind Chill")).toBe("51°")
    expect(screen.queryByText(/Gusts/)).toBeNull()
  })

  test("calm air, gusts, clear skies and missing readings", () => {
    render(
      <CurrentConditionsPanel
        state={ready({
          windSpeed: 0,
          windGust: 18,
          ceiling: "unlimited",
          temperature: null,
          description: null,
          feelsLike: null,
          sky: null,
          pressureTrend: null,
        })}
      />,
    )
    expect(screen.getByText("Wind: Calm")).toBeInTheDocument()
    expect(screen.getByText("Gusts to 18")).toBeInTheDocument()
    expect(reading("Ceiling")).toBe("Unlimited")
    expect(screen.getAllByText("N/A")).toHaveLength(2)
    expect(reading("Pressure")).toBe("30.10")
    expect(document.querySelector("svg")).toBeNull()
    expect(screen.queryByText("Wind Chill:")).toBeNull()
  })

  test("draws the sky, and names it from the icon when the station has no words (#45)", () => {
    const { container } = render(
      <CurrentConditionsPanel
        state={ready({
          description: null,
          sky: { condition: "clear", night: true },
          pressureTrend: "rising",
        })}
      />,
    )
    expect(screen.getByText("Clear")).toBeInTheDocument()
    expect(container.querySelector("svg .moon")).not.toBeNull()
    expect(reading("Pressure")).toBe("30.10↑")
  })

  test("says it is loading, then says when conditions are unavailable", () => {
    const { rerender } = render(
      <CurrentConditionsPanel state={{ status: "loading" }} />,
    )
    expect(screen.getByText(/Getting the latest observation/)).toBeVisible()
    rerender(
      <CurrentConditionsPanel
        state={{ status: "error", message: "The service answered 500" }}
      />,
    )
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Conditions unavailable",
    )
  })

  test.each([
    ["ready", ready()],
    ["loading", { status: "loading" }],
    ["error", { status: "error", message: "down" }],
  ] as const)(
    "the %s state has no accessibility violations",
    async (_, state) => {
      const { container } = render(<CurrentConditionsPanel state={state} />)
      await expectNoViolations(container)
    },
  )
})

test("sets a long sky smaller, on one line of its row (#66)", () => {
  render(
    <CurrentConditionsPanel
      state={ready({ description: "Light Rain and Fog/Mist" })}
    />,
  )
  expect(screen.getByText("Light Rain and Fog/Mist")).toHaveAttribute(
    "data-size",
    "small",
  )
  expect(screen.getByText("Light Rain and Fog/Mist")).toHaveClass("sky")
})

test("in metric, every reading is converted (#94)", () => {
  render(
    <CurrentConditionsPanel state={ready({ windGust: 18 })} units="metric" />,
  )
  // The station's own 12.2°C and 14.8 km/h, never re-converted from a
  // rounded 54°F and 9 mph (which would read 14); 18 mph gusts.
  expect(screen.getByText("12°")).toHaveClass("temperature")
  expect(screen.getByText("Wind: WNW 15")).toBeInTheDocument()
  expect(screen.getByText("Gusts to 29")).toBeInTheDocument()
  expect(reading("Dewpoint")).toBe("1°")
  expect(reading("Ceiling")).toBe("2,440 m")
  expect(reading("Visibility")).toBe("16 km")
  expect(reading("Pressure")).toBe("1019↓")
  expect(reading("Wind Chill")).toBe("11°")
})
