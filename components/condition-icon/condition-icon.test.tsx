import { render, screen } from "@testing-library/react"
import { expect, test } from "vitest"

import { expectNoViolations } from "../../test-utils/axe"
import { type Condition, ConditionIcon } from "./condition-icon"

const CONDITIONS: Condition[] = [
  "clear",
  "partly-cloudy",
  "cloudy",
  "rain",
  "snow",
  "thunderstorm",
  "fog",
]

test("is an image named for its condition", () => {
  render(<ConditionIcon condition="rain" />)
  expect(screen.getByRole("img", { name: "Rain" })).toHaveClass("icon")
})

test("a clear day is sunny and a clear night is clear, with the moon", () => {
  const { container, rerender } = render(<ConditionIcon condition="clear" />)
  expect(screen.getByRole("img", { name: "Sunny" })).toBeInTheDocument()
  expect(container.querySelector(".sun")).not.toBeNull()
  rerender(<ConditionIcon condition="clear" night />)
  expect(screen.getByRole("img", { name: "Clear" })).toBeInTheDocument()
  expect(container.querySelector(".sun")).toBeNull()
  expect(container.querySelector(".moon")).not.toBeNull()
})

test("a label replaces the condition's word", () => {
  render(<ConditionIcon condition="fog" label="Haze" />)
  expect(screen.getByRole("img", { name: "Haze" })).toBeInTheDocument()
})

test.each(CONDITIONS.flatMap(c => [[c, false] as const, [c, true] as const]))(
  "%s (night: %s) draws something and has no accessibility violations",
  async (condition, night) => {
    const { container } = render(
      <ConditionIcon condition={condition} night={night} />,
    )
    expect(container.querySelector("svg")?.childElementCount).toBeGreaterThan(0)
    await expectNoViolations(container)
  },
)
