import { useCallback, useEffect, useState } from "react"

/** About as long as each screen held on the broadcasts it recalls. */
const PAGE_MS = 10_000

/**
 * Whether a key press is the viewer stepping the cycle: a bare arrow key,
 * never one a field, a list or the browser (Alt+Left is Back) is using.
 */
function stepOf(event: KeyboardEvent): number {
  if (event.defaultPrevented) return 0
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return 0
  const target = event.target
  if (
    target instanceof Element &&
    target.closest(
      'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="dialog"], [role="listbox"], [role="slider"], [role="textbox"]',
    )
  )
    return 0
  return { ArrowRight: 1, ArrowLeft: -1 }[event.key] ?? 0
}

/** The page on screen, and a way to step from it. */
export interface Cycle {
  index: number
  /** Moves `by` pages, wrapping, and restarts the wait. */
  step: (by: number) => void
}

/**
 * The page on screen, of `count`: it moves on every `pageMs` unless
 * `paused`, and the left and right arrow keys step back and forth,
 * restarting the wait, unless the press belongs to a field, a dialog or the
 * browser.
 */
export function useCycle(
  count: number,
  pageMs = PAGE_MS,
  paused = false,
): Cycle {
  const [index, setIndex] = useState(0)
  const [stepped, setStepped] = useState(0)

  useEffect(() => {
    if (count < 2 || paused) return
    const timer = setInterval(() => setIndex(i => (i + 1) % count), pageMs)
    return () => clearInterval(timer)
  }, [count, pageMs, paused, stepped])

  const step = useCallback(
    (by: number) => {
      if (count < 1) return
      setIndex(i => (i + by + count) % count)
      setStepped(s => s + 1)
    },
    [count],
  )

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const by = stepOf(event)
      if (by) step(by)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [step])

  // Pages can disappear as data loads or fails; never point past the end.
  return { index: count ? index % count : 0, step }
}
