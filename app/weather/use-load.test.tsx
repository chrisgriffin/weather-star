import { act, renderHook, waitFor } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"

import { currentConditions } from "./fixtures"
import { DEFAULT_LOCATION } from "./location"
import { useLoad } from "./use-load"

afterEach(() => {
  vi.useRealTimers()
})

test("starts loading, then holds the data for the location", async () => {
  const load = vi.fn().mockResolvedValue(currentConditions)
  const { result } = renderHook(() => useLoad(DEFAULT_LOCATION, load))
  expect(result.current).toEqual({ status: "loading" })
  await waitFor(() => {
    expect(result.current).toEqual({ status: "ready", data: currentConditions })
  })
  expect(load).toHaveBeenCalledWith(DEFAULT_LOCATION)
})

test("a first load that fails reports the error", async () => {
  const load = vi.fn().mockRejectedValue(new Error("The service is down"))
  const { result } = renderHook(() => useLoad(DEFAULT_LOCATION, load))
  await waitFor(() => {
    expect(result.current).toEqual({
      status: "error",
      message: "The service is down",
    })
  })
})

test("reloads on the interval and keeps the last good data when a reload fails", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const load = vi
    .fn()
    .mockResolvedValueOnce(currentConditions)
    .mockRejectedValueOnce(new Error("timeout"))
    .mockResolvedValueOnce({ ...currentConditions, temperature: 60 })
  const { result } = renderHook(() => useLoad(DEFAULT_LOCATION, load, 1000))
  await waitFor(() => {
    expect(result.current.status).toBe("ready")
  })

  await act(() => vi.advanceTimersByTimeAsync(1000))
  expect(load).toHaveBeenCalledTimes(2)
  expect(result.current).toEqual({ status: "ready", data: currentConditions })

  await act(() => vi.advanceTimersByTimeAsync(1000))
  expect(load).toHaveBeenCalledTimes(3)
  expect(result.current).toMatchObject({
    status: "ready",
    data: { temperature: 60 },
  })
})

test("a new location loads again, and never shows the old place's data (#47)", async () => {
  const load = vi.fn().mockResolvedValue(currentConditions)
  const { result, rerender } = renderHook(({ at }) => useLoad(at, load), {
    initialProps: { at: DEFAULT_LOCATION },
  })
  await waitFor(() => {
    expect(result.current.status).toBe("ready")
  })
  const portland = { latitude: 45.52, longitude: -122.68 }
  rerender({ at: portland })
  expect(result.current).toEqual({ status: "loading" })
  await waitFor(() => {
    expect(load).toHaveBeenLastCalledWith(portland)
  })
})
