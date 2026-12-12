import { act, renderHook, waitFor } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"

import { currentConditions } from "./fixtures"
import { DEFAULT_LOCATION } from "./location"
import { useCurrentConditions } from "./use-current-conditions"

const locate = () => Promise.resolve(DEFAULT_LOCATION)

afterEach(() => {
  vi.useRealTimers()
})

test("starts loading, then holds the conditions for the located place", async () => {
  const load = vi.fn().mockResolvedValue(currentConditions)
  const { result } = renderHook(() => useCurrentConditions(locate, load))
  expect(result.current).toEqual({ status: "loading" })
  await waitFor(() => {
    expect(result.current).toEqual({
      status: "ready",
      conditions: currentConditions,
    })
  })
  expect(load).toHaveBeenCalledWith(DEFAULT_LOCATION)
})

test("a first load that fails reports the error", async () => {
  const load = vi.fn().mockRejectedValue(new Error("The service is down"))
  const { result } = renderHook(() => useCurrentConditions(locate, load))
  await waitFor(() => {
    expect(result.current).toEqual({
      status: "error",
      message: "The service is down",
    })
  })
})

test("a location that cannot be found reports the error (#44)", async () => {
  const load = vi.fn()
  const { result } = renderHook(() =>
    useCurrentConditions(() => Promise.reject(new Error("No location")), load),
  )
  await waitFor(() => {
    expect(result.current).toEqual({ status: "error", message: "No location" })
  })
  expect(load).not.toHaveBeenCalled()
})

test("reloads on the interval and keeps the last good conditions when a reload fails", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const load = vi
    .fn()
    .mockResolvedValueOnce(currentConditions)
    .mockRejectedValueOnce(new Error("timeout"))
    .mockResolvedValueOnce({ ...currentConditions, temperature: 60 })
  const { result } = renderHook(() => useCurrentConditions(locate, load, 1000))
  await waitFor(() => {
    expect(result.current.status).toBe("ready")
  })

  await act(() => vi.advanceTimersByTimeAsync(1000))
  expect(load).toHaveBeenCalledTimes(2)
  expect(result.current).toEqual({
    status: "ready",
    conditions: currentConditions,
  })

  await act(() => vi.advanceTimersByTimeAsync(1000))
  expect(load).toHaveBeenCalledTimes(3)
  expect(result.current).toMatchObject({
    status: "ready",
    conditions: { temperature: 60 },
  })
})
