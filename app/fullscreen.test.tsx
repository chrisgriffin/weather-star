import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, expect, test, vi } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { FullscreenButton } from "./fullscreen"

/** jsdom has no Fullscreen API: stand one in, with the page full or not. */
function fakeFullscreen(enabled = true) {
  let element: Element | null = null
  const change = () => document.dispatchEvent(new Event("fullscreenchange"))
  Object.defineProperty(document, "fullscreenEnabled", {
    configurable: true,
    get: () => enabled,
  })
  Object.defineProperty(document, "fullscreenElement", {
    configurable: true,
    get: () => element,
  })
  const request = vi.fn(() => {
    element = document.documentElement
    change()
    return Promise.resolve()
  })
  const exit = vi.fn(() => {
    element = null
    change()
    return Promise.resolve()
  })
  document.documentElement.requestFullscreen = request
  document.exitFullscreen = exit
  return { request, exit }
}

afterEach(() => {
  for (const key of ["fullscreenEnabled", "fullscreenElement"])
    Reflect.deleteProperty(document, key)
})

test("goes fullscreen, then out again, swapping its name and icon (#150)", async () => {
  const { request, exit } = fakeFullscreen()
  const user = userEvent.setup()
  render(<FullscreenButton />)
  const enter = screen.getByRole("button", { name: "Fullscreen" })
  expect(enter).toHaveAttribute("title", "Fullscreen")
  expect(enter.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
  const expand = enter.querySelector("path")?.getAttribute("d")
  await expectNoViolations(document.body)

  await user.click(enter)
  expect(request).toHaveBeenCalledOnce()
  const leave = screen.getByRole("button", { name: "Exit fullscreen" })
  expect(leave).toHaveAttribute("title", "Exit fullscreen")
  expect(leave.querySelector("path")?.getAttribute("d")).not.toBe(expand)

  await user.click(leave)
  expect(exit).toHaveBeenCalledOnce()
  expect(screen.getByRole("button", { name: "Fullscreen" })).toBeInTheDocument()
})

test("follows Escape, which leaves fullscreen without a press (#150)", () => {
  fakeFullscreen()
  render(<FullscreenButton />)
  act(() => void document.documentElement.requestFullscreen())
  expect(
    screen.getByRole("button", { name: "Exit fullscreen" }),
  ).toBeInTheDocument()
  act(() => void document.exitFullscreen())
  expect(screen.getByRole("button", { name: "Fullscreen" })).toBeInTheDocument()
})

test("draws nothing where fullscreen is unavailable (#150)", () => {
  fakeFullscreen(false)
  const { container } = render(<FullscreenButton />)
  expect(container).toBeEmptyDOMElement()
})
