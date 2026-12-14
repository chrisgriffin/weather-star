import { render, screen } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"

import { ScreenGuard } from "./screen-guard"

afterEach(() => {
  vi.restoreAllMocks()
})

function Bomb({ explode }: { explode: boolean }): string {
  if (explode) throw new Error("boom")
  return "screens"
}

test("a child that throws shows the fallback, not a blank page (#88)", () => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  render(
    <ScreenGuard fallback={<p>Weather unavailable</p>} resetKeys={[1]}>
      <Bomb explode />
    </ScreenGuard>,
  )
  expect(screen.getByText("Weather unavailable")).toBeInTheDocument()
})

test("the screens are tried again when a reset key changes, not before (#88)", () => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  const fallback = <p>Weather unavailable</p>
  const { rerender } = render(
    <ScreenGuard fallback={fallback} resetKeys={[1]}>
      <Bomb explode />
    </ScreenGuard>,
  )
  rerender(
    <ScreenGuard fallback={fallback} resetKeys={[1]}>
      <Bomb explode={false} />
    </ScreenGuard>,
  )
  expect(screen.getByText("Weather unavailable")).toBeInTheDocument()
  rerender(
    <ScreenGuard fallback={fallback} resetKeys={[2]}>
      <Bomb explode={false} />
    </ScreenGuard>,
  )
  expect(screen.getByText("screens")).toBeInTheDocument()
})
