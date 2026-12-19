import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { useCycle } from "./cycle"

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

/** `n` pages, keyed "p0", "p1", … */
const pages = (n: number) => Array.from({ length: n }, (_, i) => `p${i}`)

const press = (key: string) =>
  act(() => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key }))
  })

test("moves on every page and wraps to the first (#47)", () => {
  const { result } = renderHook(() => useCycle(pages(3), 1000))
  expect(result.current.index).toBe(0)
  act(() => vi.advanceTimersByTime(1000))
  expect(result.current.index).toBe(1)
  act(() => vi.advanceTimersByTime(2000))
  expect(result.current.index).toBe(0)
})

test("the arrow keys step both ways and restart the wait (#47)", () => {
  const { result } = renderHook(() => useCycle(pages(3), 1000))
  press("ArrowLeft")
  expect(result.current.index).toBe(2)
  act(() => vi.advanceTimersByTime(900))
  press("ArrowRight")
  expect(result.current.index).toBe(0)
  act(() => vi.advanceTimersByTime(900))
  expect(result.current.index).toBe(0)
  act(() => vi.advanceTimersByTime(100))
  expect(result.current.index).toBe(1)
})

test("a page count that shrinks never points past the end, and one page holds", () => {
  const { result, rerender } = renderHook(({ n }) => useCycle(pages(n), 1000), {
    initialProps: { n: 4 },
  })
  press("ArrowLeft")
  expect(result.current.index).toBe(3)
  rerender({ n: 2 })
  expect(result.current.index).toBe(1)
  rerender({ n: 1 })
  act(() => vi.advanceTimersByTime(5000))
  expect(result.current.index).toBe(0)
})

test("an arrow key a field, a dialog or the browser is using never steps (#48)", () => {
  const { result } = renderHook(() => useCycle(pages(4), 1000))
  const field = document.createElement("input")
  const dialog = document.createElement("div")
  dialog.setAttribute("role", "dialog")
  const button = document.createElement("button")
  dialog.append(button)
  document.body.append(field, dialog)
  const from = (target: Element, init: KeyboardEventInit) =>
    act(() => {
      target.dispatchEvent(
        new KeyboardEvent("keydown", { bubbles: true, ...init }),
      )
    })

  from(field, { key: "ArrowRight" })
  from(button, { key: "ArrowRight" })
  from(document.body, { key: "ArrowRight", altKey: true })
  from(document.body, { key: "ArrowRight", metaKey: true })
  from(document.body, { key: "ArrowRight", shiftKey: true })
  from(document.body, { key: "ArrowRight", ctrlKey: true })
  expect(result.current.index).toBe(0)
  // The wait was never restarted either: the page moves on time.
  act(() => vi.advanceTimersByTime(1000))
  expect(result.current.index).toBe(1)
  // A bare arrow anywhere else still steps.
  from(document.body, { key: "ArrowRight" })
  expect(result.current.index).toBe(2)
  field.remove()
  dialog.remove()
})

test("paused, the page holds until stepped, and the wait restarts on resume (#78)", () => {
  const { result, rerender } = renderHook(
    ({ paused }) => useCycle(pages(3), 1000, paused),
    { initialProps: { paused: true } },
  )
  act(() => vi.advanceTimersByTime(5000))
  expect(result.current.index).toBe(0)
  press("ArrowRight")
  expect(result.current.index).toBe(1)
  act(() => result.current.step(1))
  expect(result.current.index).toBe(2)
  act(() => vi.advanceTimersByTime(5000))
  expect(result.current.index).toBe(2)
  rerender({ paused: false })
  act(() => vi.advanceTimersByTime(999))
  expect(result.current.index).toBe(2)
  act(() => vi.advanceTimersByTime(1))
  expect(result.current.index).toBe(0)
})

test("step moves both ways, wraps, and restarts the wait (#78)", () => {
  const { result } = renderHook(() => useCycle(pages(3), 1000))
  act(() => result.current.step(-1))
  expect(result.current.index).toBe(2)
  act(() => vi.advanceTimersByTime(900))
  act(() => result.current.step(1))
  expect(result.current.index).toBe(0)
  act(() => vi.advanceTimersByTime(900))
  expect(result.current.index).toBe(0)
})

/** The cycle, paused, on three pages whose keys a test can change. */
const renderPaused = () =>
  renderHook(({ keys }) => useCycle(keys, 1000, true), {
    initialProps: { keys: ["current", "local", "radar"] },
  })

test("paused, the page on screen holds when pages are inserted ahead of it (#78)", () => {
  const { result, rerender } = renderPaused()
  act(() => result.current.step(2))
  expect(result.current.index).toBe(2)
  // The forecast loads: its pages replace the one status page, ahead of radar.
  rerender({
    keys: ["current", "local-Today-0", "local-Tonight-0", "extended", "radar"],
  })
  expect(result.current.index).toBe(4)
  act(() => vi.advanceTimersByTime(5000))
  expect(result.current.index).toBe(4)
})

test("paused, the page on screen holds when a reload changes the pages ahead of it (#78)", () => {
  const before = ["current", "local-Today-0", "local-Today-1", "extended"]
  const { result, rerender } = renderHook(
    ({ keys }) => useCycle(keys, 1000, true),
    { initialProps: { keys: before } },
  )
  act(() => result.current.step(3))
  rerender({ keys: ["current", "local-Today-0", "extended"] })
  expect(result.current.index).toBe(2)
  // A new list with the same pages moves nothing.
  rerender({ keys: ["current", "local-Today-0", "extended"] })
  expect(result.current.index).toBe(2)
  // Stepping still steps from the held page.
  act(() => result.current.step(-1))
  expect(result.current.index).toBe(1)
})

test("paused, a page that is gone gives way to what sits at its place (#78)", () => {
  const { result, rerender } = renderPaused()
  act(() => result.current.step(1))
  rerender({ keys: ["current", "local-Today-0", "radar"] })
  expect(result.current.index).toBe(1)
})

test("running, the page on screen holds when pages change around it (#112)", () => {
  const { result, rerender } = renderHook(({ keys }) => useCycle(keys, 1000), {
    initialProps: { keys: ["current", "local", "radar"] },
  })
  act(() => result.current.step(2))
  rerender({ keys: ["current", "local-Today-0", "extended", "radar"] })
  expect(result.current.index).toBe(3)
})

test("running, a resize that re-pages the forecast neither jumps nor stalls the cycle (#112)", () => {
  const wide = ["current", "local-Today-0", "extended", "radar"]
  const narrow = [
    "current",
    "local-Today-0",
    "local-Today-1",
    "extended",
    "radar",
  ]
  const { result, rerender } = renderHook(({ keys }) => useCycle(keys, 1000), {
    initialProps: { keys: wide },
  })
  act(() => result.current.step(2))
  expect(wide[result.current.index]).toBe("extended")
  act(() => vi.advanceTimersByTime(600))
  // The window is dragged back and forth while the wait runs.
  rerender({ keys: narrow })
  expect(narrow[result.current.index]).toBe("extended")
  act(() => vi.advanceTimersByTime(200))
  rerender({ keys: wide })
  expect(wide[result.current.index]).toBe("extended")
  act(() => vi.advanceTimersByTime(200))
  expect(wide[result.current.index]).toBe("radar")
})
