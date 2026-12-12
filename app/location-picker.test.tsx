import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { IDLE_MS, LocationPicker } from "./location-picker"

const portland = {
  name: "Portland, Oregon",
  latitude: 45.52,
  longitude: -122.68,
}
const maine = { name: "Portland, Maine", latitude: 43.66, longitude: -70.26 }

function setup(overrides = {}) {
  const props = {
    onChoose: vi.fn(),
    onAskBrowser: vi.fn().mockResolvedValue(true),
    search: vi.fn().mockResolvedValue([portland, maine]),
    ...overrides,
  }
  render(<LocationPicker {...props} />)
  return { ...props, user: userEvent.setup() }
}

test("searches a city, offers the matches, and hands back the one picked (#47)", async () => {
  const { user, search, onChoose } = setup()
  await user.click(screen.getByRole("button", { name: "Change location" }))
  const input = screen.getByLabelText("City or ZIP")
  expect(input).toHaveFocus()
  await user.type(input, "Portland{Enter}")
  expect(search).toHaveBeenCalledWith("Portland")
  await user.click(screen.getByRole("button", { name: "Portland, Maine" }))
  expect(onChoose).toHaveBeenCalledWith(maine)
  expect(screen.queryByRole("dialog")).toBeNull()
  expect(screen.getByRole("button", { name: "Change location" })).toHaveFocus()
})

test("says when nothing matches, and when the search fails (#47)", async () => {
  const search = vi
    .fn()
    .mockResolvedValueOnce([])
    .mockRejectedValueOnce(new Error("The place search answered 500"))
  const { user } = setup({ search })
  await user.click(screen.getByRole("button", { name: "Change location" }))
  await user.type(screen.getByLabelText("City or ZIP"), "Nowhere{Enter}")
  expect(screen.getByRole("status")).toHaveTextContent("No US place matches")
  await user.click(screen.getByRole("button", { name: "Search" }))
  expect(screen.getByRole("status")).toHaveTextContent("answered 500")
})

test("asks the browser, and says so when it will not share (#47)", async () => {
  const onAskBrowser = vi
    .fn()
    .mockResolvedValueOnce(false)
    .mockResolvedValue(true)
  const { user } = setup({ onAskBrowser })
  await user.click(screen.getByRole("button", { name: "Change location" }))
  await user.click(screen.getByRole("button", { name: "Use my location" }))
  expect(screen.getByRole("status")).toHaveTextContent("did not share")
  await user.click(screen.getByRole("button", { name: "Use my location" }))
  expect(screen.queryByRole("dialog")).toBeNull()
})

test("Escape closes it", async () => {
  const { user } = setup()
  await user.click(screen.getByRole("button", { name: "Change location" }))
  await user.keyboard("{Escape}")
  expect(screen.queryByRole("dialog")).toBeNull()
})

test("has no accessibility violations, closed or open with matches", async () => {
  const { user } = setup()
  await expectNoViolations(document.body)
  await user.click(screen.getByRole("button", { name: "Change location" }))
  await user.type(screen.getByLabelText("City or ZIP"), "Portland{Enter}")
  await screen.findByRole("button", { name: "Portland, Oregon" })
  await expectNoViolations(document.body)
})

test("the opener steps out of the picture when idle and comes back on a move (#52)", () => {
  vi.useFakeTimers()
  try {
    setup()
    const box = screen.getByRole("button", {
      name: "Change location",
    }).parentElement!
    expect(box).not.toHaveAttribute("data-idle")
    act(() => vi.advanceTimersByTime(IDLE_MS))
    expect(box).toHaveAttribute("data-idle")
    fireEvent.pointerMove(window)
    expect(box).not.toHaveAttribute("data-idle")
    act(() => vi.advanceTimersByTime(IDLE_MS - 1))
    expect(box).not.toHaveAttribute("data-idle")
    fireEvent.keyDown(window, { key: "Tab" })
    act(() => vi.advanceTimersByTime(IDLE_MS - 1))
    expect(box).not.toHaveAttribute("data-idle")
  } finally {
    vi.useRealTimers()
  }
})
