import { render, screen } from "@testing-library/react"
import { expect, test } from "vitest"

import { expectNoViolations } from "../../test-utils/axe"
import { TitleCard } from "./title-card"

const card = () =>
  render(<TitleCard logo="Your logo here" status="Getting the weather…" />)

test("is headed Local Forecast and carries the logo (#50)", () => {
  card()
  expect(
    screen.getByRole("heading", { level: 1, name: "Local Forecast" }),
  ).toBeInTheDocument()
  expect(screen.getByText("Your logo here")).toBeInTheDocument()
})

test("tells a screen reader what is loading (#50)", () => {
  card()
  expect(screen.getByRole("status")).toHaveTextContent("Getting the weather…")
})

test("draws its scene as decoration (#50)", () => {
  const { container } = card()
  expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
})

test("has no accessibility violations (#50)", async () => {
  const { container } = card()
  await expectNoViolations(container)
})
