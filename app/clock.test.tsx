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

test("a 24-hour clock shows the hour in two digits and no AM or PM (#94)", () => {
  expect(formatClock(noon, "America/New_York", false).time).toBe("12:00:05")
  expect(formatClock(noon, "America/Los_Angeles", false).time).toBe("09:00:05")
  const evening = new Date(noon.getTime() + 5 * 60 * 60 * 1000)
  expect(formatClock(evening, "America/New_York", false).time).toBe("17:00:05")
  const midnight = new Date(noon.getTime() + 12 * 60 * 60 * 1000)
  expect(formatClock(midnight, "America/New_York", false).time).toBe("00:00:05")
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
