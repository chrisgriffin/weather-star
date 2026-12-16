import { act, render, screen } from "@testing-library/react"
import { expect, test } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { useScreenSize } from "./screen-size"
import { fitScale, fitScreen, Stage } from "./stage"

test("fits 4:3 inside the window's shorter side", () => {
  expect(fitScale(1280, 960)).toBe(2)
  expect(fitScale(1920, 960)).toBe(2)
  expect(fitScale(320, 960)).toBe(0.5)
})

test("stretches the screen to the window's shape at that scale (#112)", () => {
  expect(fitScreen(1920, 1080)).toEqual({
    scale: 2.25,
    width: 853,
    height: 480,
  })
  expect(fitScreen(1280, 960)).toEqual({ scale: 2, width: 640, height: 480 })
  expect(fitScreen(800, 1200)).toEqual({ scale: 1.25, width: 640, height: 960 })
})

const Size = () => {
  const { width, height } = useScreenSize()
  return <p>{`${width} by ${height}`}</p>
}

test("fills the window, tells the screens their size, and follows a resize", () => {
  window.innerWidth = 1920
  window.innerHeight = 1080
  render(
    <Stage>
      <Size />
    </Stage>,
  )
  const fit = screen.getByTestId("stage-fit")
  const inner = screen.getByTestId("stage-screen")
  expect(fit).toHaveStyle({ width: "1919.25px", height: "1080px" })
  expect(inner.style.getPropertyValue("--screen-width")).toBe("853px")
  expect(inner.style.getPropertyValue("--screen-height")).toBe("480px")
  expect(screen.getByText("853 by 480")).toBeInTheDocument()
  act(() => {
    window.innerWidth = 640
    window.innerHeight = 480
    window.dispatchEvent(new Event("resize"))
  })
  expect(fit).toHaveStyle({ width: "640px", height: "480px" })
  expect(screen.getByText("640 by 480")).toBeInTheDocument()
})

test("outside a stage, the screens are 640 by 480", () => {
  render(<Size />)
  expect(screen.getByText("640 by 480")).toBeInTheDocument()
})

test("has no accessibility violations", async () => {
  const { container } = render(<Stage>screen</Stage>)
  await expectNoViolations(container)
})
