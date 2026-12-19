import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { INTRO_MS, useIntro } from "./intro"

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

test("by default the card shows for at least five seconds (#172)", () => {
  expect(INTRO_MS).toBe(5000)
  const { result, rerender } = renderHook(({ loading }) => useIntro(loading), {
    initialProps: { loading: true },
  })
  rerender({ loading: false })
  act(() => vi.advanceTimersByTime(4999))
  expect(result.current).toBe(true)
  act(() => vi.advanceTimersByTime(1))
  expect(result.current).toBe(false)
})

test("holds for the full time when the load finishes first (#50)", () => {
  const { result, rerender } = renderHook(
    ({ loading }) => useIntro(loading, 3000),
    { initialProps: { loading: true } },
  )
  rerender({ loading: false })
  expect(result.current).toBe(true)
  act(() => vi.advanceTimersByTime(2999))
  expect(result.current).toBe(true)
  act(() => vi.advanceTimersByTime(1))
  expect(result.current).toBe(false)
})

test("holds past the time while still loading (#50)", () => {
  const { result, rerender } = renderHook(
    ({ loading }) => useIntro(loading, 3000),
    { initialProps: { loading: true } },
  )
  act(() => vi.advanceTimersByTime(5000))
  expect(result.current).toBe(true)
  rerender({ loading: false })
  expect(result.current).toBe(false)
})

test("a new load puts the card up again and restarts the hold (#50)", () => {
  const { result, rerender } = renderHook(
    ({ loading }) => useIntro(loading, 3000),
    { initialProps: { loading: true } },
  )
  rerender({ loading: false })
  act(() => vi.advanceTimersByTime(3000))
  expect(result.current).toBe(false)
  rerender({ loading: true })
  rerender({ loading: false })
  expect(result.current).toBe(true)
  act(() => vi.advanceTimersByTime(3000))
  expect(result.current).toBe(false)
})

test("a zero hold follows the load alone (#50)", () => {
  const { result, rerender } = renderHook(
    ({ loading }) => useIntro(loading, 0),
    { initialProps: { loading: true } },
  )
  expect(result.current).toBe(true)
  rerender({ loading: false })
  expect(result.current).toBe(false)
})
