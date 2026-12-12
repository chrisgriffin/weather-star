import { act, render, screen } from "@testing-library/react"
import { expect, test } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { fitScale, Stage } from "./stage"

test("fits 4:3 inside the window's shorter side", () => {
  expect(fitScale(1280, 960)).toBe(2)
  expect(fitScale(1920, 960)).toBe(2)
  expect(fitScale(320, 960)).toBe(0.5)
})

test("sizes the screen to the window and follows a resize", () => {
  window.innerWidth = 1280
  window.innerHeight = 960
  render(<Stage>screen</Stage>)
  const fit = screen.getByTestId("stage-fit")
  expect(fit).toHaveStyle({ width: "1280px", height: "960px" })
  act(() => {
    window.innerWidth = 640
    window.dispatchEvent(new Event("resize"))
  })
  expect(fit).toHaveStyle({ width: "640px", height: "480px" })
})

test("has no accessibility violations", async () => {
  const { container } = render(<Stage>screen</Stage>)
  await expectNoViolations(container)
})
