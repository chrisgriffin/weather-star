import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { useCycle } from "./cycle"

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

const press = (key: string) =>
  act(() => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key }))
  })

test("moves on every page and wraps to the first (#47)", () => {
  const { result } = renderHook(() => useCycle(3, 1000))
  expect(result.current).toBe(0)
  act(() => vi.advanceTimersByTime(1000))
  expect(result.current).toBe(1)
  act(() => vi.advanceTimersByTime(2000))
  expect(result.current).toBe(0)
})

test("the arrow keys step both ways and restart the wait (#47)", () => {
  const { result } = renderHook(() => useCycle(3, 1000))
  press("ArrowLeft")
  expect(result.current).toBe(2)
  act(() => vi.advanceTimersByTime(900))
  press("ArrowRight")
  expect(result.current).toBe(0)
  act(() => vi.advanceTimersByTime(900))
  expect(result.current).toBe(0)
  act(() => vi.advanceTimersByTime(100))
  expect(result.current).toBe(1)
})

test("a page count that shrinks never points past the end, and one page holds", () => {
  const { result, rerender } = renderHook(({ n }) => useCycle(n, 1000), {
    initialProps: { n: 4 },
  })
  press("ArrowLeft")
  expect(result.current).toBe(3)
  rerender({ n: 2 })
  expect(result.current).toBe(1)
  rerender({ n: 1 })
  act(() => vi.advanceTimersByTime(5000))
  expect(result.current).toBe(0)
})
