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

test("keeps the loading status for a screen reader only (#50)", () => {
  card()
  expect(screen.getByRole("status")).toHaveClass("hidden")
})

test("shows the status on the card when asked to (#88)", () => {
  render(
    <TitleCard logo="Your logo here" status="Weather unavailable" showStatus />,
  )
  const status = screen.getByRole("status")
  expect(status).toHaveTextContent("Weather unavailable")
  expect(status).toHaveClass("status")
  expect(status).not.toHaveClass("hidden")
})

test("draws its scene as decoration (#50)", () => {
  const { container } = card()
  expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
})

test("has no accessibility violations (#50)", async () => {
  const { container } = card()
  await expectNoViolations(container)
})
