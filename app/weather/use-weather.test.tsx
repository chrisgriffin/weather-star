import { act, renderHook, waitFor } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"

import { currentConditions } from "./fixtures"
import { useWeather } from "./use-weather"

afterEach(() => {
  vi.useRealTimers()
})

test("starts loading, then holds what the loader returned", async () => {
  const load = vi.fn().mockResolvedValue(currentConditions)
  const { result } = renderHook(() => useWeather(load))
  expect(result.current).toEqual({ status: "loading" })
  await waitFor(() => {
    expect(result.current).toEqual({ status: "ready", data: currentConditions })
  })
  expect(load).toHaveBeenCalledTimes(1)
})

test("a first load that fails reports the error", async () => {
  const load = vi.fn().mockRejectedValue(new Error("The service is down"))
  const { result } = renderHook(() => useWeather(load))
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
  const { result } = renderHook(() => useWeather(load, 1000))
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

test("a new loader, for a new place, starts over from loading (#47)", async () => {
  const atlanta = vi.fn().mockResolvedValue(currentConditions)
  let resolveDenver: (v: typeof currentConditions) => void = () => {}
  const denver = vi.fn(
    () => new Promise<typeof currentConditions>(r => (resolveDenver = r)),
  )
  const { result, rerender } = renderHook(({ load }) => useWeather(load), {
    initialProps: { load: atlanta as () => Promise<typeof currentConditions> },
  })
  await waitFor(() => {
    expect(result.current.status).toBe("ready")
  })
  rerender({ load: denver })
  expect(result.current).toEqual({ status: "loading" })
  const denverConditions = { ...currentConditions, place: "Denver, CO" }
  await act(async () => resolveDenver(denverConditions))
  expect(result.current).toEqual({ status: "ready", data: denverConditions })
})
