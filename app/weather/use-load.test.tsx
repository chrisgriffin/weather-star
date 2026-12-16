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

test("a failing first load retries after 15s, then 30s, then every 60s, and shows the data once one succeeds (#113)", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const down = new Error("The service is down")
  const load = vi
    .fn()
    .mockRejectedValueOnce(down)
    .mockRejectedValueOnce(down)
    .mockRejectedValueOnce(down)
    .mockRejectedValueOnce(down)
    .mockResolvedValueOnce(currentConditions)
  const { result } = renderHook(() => useLoad(DEFAULT_LOCATION, load))
  await act(() => vi.advanceTimersByTimeAsync(0))
  expect(load).toHaveBeenCalledTimes(1)
  expect(result.current).toEqual({
    status: "error",
    message: "The service is down",
  })

  for (const [wait, calls] of [
    [15_000, 2],
    [30_000, 3],
    [60_000, 4],
    [60_000, 5],
  ] as const) {
    await act(() => vi.advanceTimersByTimeAsync(wait - 1))
    expect(load).toHaveBeenCalledTimes(calls - 1)
    await act(() => vi.advanceTimersByTimeAsync(1))
    expect(load).toHaveBeenCalledTimes(calls)
  }
  expect(result.current).toEqual({ status: "ready", data: currentConditions })
})

test("after a retry succeeds, reloads go back to the usual interval (#113)", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const load = vi
    .fn()
    .mockRejectedValueOnce(new Error("timeout"))
    .mockResolvedValue(currentConditions)
  const { result } = renderHook(() => useLoad(DEFAULT_LOCATION, load, 120_000))
  await act(() => vi.advanceTimersByTimeAsync(15_000))
  expect(load).toHaveBeenCalledTimes(2)
  expect(result.current.status).toBe("ready")

  await act(() => vi.advanceTimersByTimeAsync(119_999))
  expect(load).toHaveBeenCalledTimes(2)
  await act(() => vi.advanceTimersByTimeAsync(1))
  expect(load).toHaveBeenCalledTimes(3)
})

test("a failed reload keeps the data on screen and starts no retries (#113)", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const load = vi
    .fn()
    .mockResolvedValueOnce(currentConditions)
    .mockRejectedValueOnce(new Error("timeout"))
    .mockResolvedValue(currentConditions)
  const { result } = renderHook(() => useLoad(DEFAULT_LOCATION, load, 120_000))
  await act(() => vi.advanceTimersByTimeAsync(0))
  await act(() => vi.advanceTimersByTimeAsync(120_000))
  expect(load).toHaveBeenCalledTimes(2)
  expect(result.current).toEqual({ status: "ready", data: currentConditions })

  await act(() => vi.advanceTimersByTimeAsync(119_999))
  expect(load).toHaveBeenCalledTimes(2)
  expect(result.current).toEqual({ status: "ready", data: currentConditions })
  await act(() => vi.advanceTimersByTimeAsync(1))
  expect(load).toHaveBeenCalledTimes(3)
})

test("unmounting cancels a pending retry (#113)", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const load = vi.fn().mockRejectedValue(new Error("The service is down"))
  const { unmount } = renderHook(() => useLoad(DEFAULT_LOCATION, load))
  await act(() => vi.advanceTimersByTimeAsync(0))
  expect(load).toHaveBeenCalledTimes(1)
  expect(vi.getTimerCount()).toBe(1)
  unmount()
  expect(vi.getTimerCount()).toBe(0)
  await act(() => vi.advanceTimersByTimeAsync(5 * 60_000))
  expect(load).toHaveBeenCalledTimes(1)
})

test("a new location drops the old place's pending retry and starts over (#113)", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const load = vi
    .fn()
    .mockRejectedValueOnce(new Error("timeout"))
    .mockResolvedValue(currentConditions)
  const { result, rerender } = renderHook(({ at }) => useLoad(at, load), {
    initialProps: { at: DEFAULT_LOCATION },
  })
  await act(() => vi.advanceTimersByTimeAsync(0))
  expect(result.current.status).toBe("error")
  const portland = { latitude: 45.52, longitude: -122.68 }
  rerender({ at: portland })
  await act(() => vi.advanceTimersByTimeAsync(0))
  expect(load).toHaveBeenCalledTimes(2)
  expect(load).toHaveBeenLastCalledWith(portland)
  expect(result.current.status).toBe("ready")
  await act(() => vi.advanceTimersByTimeAsync(15_000))
  expect(load).toHaveBeenCalledTimes(2)
})

test("a first load that never answers errors after 30 seconds, retries 15 seconds later, and ignores its late result (#113)", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  let answerLate: (value: unknown) => void = () => undefined
  const load = vi
    .fn()
    .mockReturnValueOnce(
      new Promise(resolve => {
        answerLate = resolve
      }),
    )
    .mockResolvedValue({ ...currentConditions, temperature: 60 })
  const { result } = renderHook(() => useLoad(DEFAULT_LOCATION, load))
  await act(() => vi.advanceTimersByTimeAsync(29_999))
  expect(result.current).toEqual({ status: "loading" })
  await act(() => vi.advanceTimersByTimeAsync(1))
  expect(result.current).toEqual({
    status: "error",
    message: "No answer in 30 seconds",
  })

  await act(() => {
    answerLate(currentConditions)
    return vi.advanceTimersByTimeAsync(0)
  })
  expect(result.current.status).toBe("error")

  await act(() => vi.advanceTimersByTimeAsync(14_999))
  expect(load).toHaveBeenCalledTimes(1)
  await act(() => vi.advanceTimersByTimeAsync(1))
  expect(load).toHaveBeenCalledTimes(2)
  expect(result.current).toMatchObject({
    status: "ready",
    data: { temperature: 60 },
  })
})

test("a reload that never answers keeps the data, and the next reload still comes at the interval (#113)", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const load = vi
    .fn()
    .mockResolvedValueOnce(currentConditions)
    .mockReturnValueOnce(new Promise(() => undefined))
    .mockResolvedValue({ ...currentConditions, temperature: 60 })
  const { result } = renderHook(() => useLoad(DEFAULT_LOCATION, load, 120_000))
  await act(() => vi.advanceTimersByTimeAsync(0))
  await act(() => vi.advanceTimersByTimeAsync(120_000))
  expect(load).toHaveBeenCalledTimes(2)

  await act(() => vi.advanceTimersByTimeAsync(30_000))
  expect(result.current).toEqual({ status: "ready", data: currentConditions })
  await act(() => vi.advanceTimersByTimeAsync(119_999))
  expect(load).toHaveBeenCalledTimes(2)
  await act(() => vi.advanceTimersByTimeAsync(1))
  expect(load).toHaveBeenCalledTimes(3)
  expect(result.current).toMatchObject({
    status: "ready",
    data: { temperature: 60 },
  })
})
