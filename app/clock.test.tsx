import { act, render, screen } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { Clock, formatClock } from "./clock"

afterEach(() => {
  vi.useRealTimers()
})

const noon = new Date("2026-12-12T17:00:05Z")

test("formats the time to the second and the date in capitals", () => {
  expect(formatClock(noon, "America/New_York")).toEqual({
    time: "12:00:05 PM",
    date: "SAT DEC 12",
  })
  expect(formatClock(noon, "America/Los_Angeles").time).toBe("9:00:05 AM")
})

test("ticks every second", () => {
  vi.useFakeTimers()
  vi.setSystemTime(noon)
  render(<Clock timeZone="America/New_York" />)
  expect(screen.getByText("12:00:05 PM")).toBeInTheDocument()
  act(() => {
    vi.advanceTimersByTime(1000)
  })
  expect(screen.getByText("12:00:06 PM")).toBeInTheDocument()
})

test("has no accessibility violations", async () => {
  const { container } = render(<Clock timeZone="America/New_York" />)
  await expectNoViolations(container)
})
