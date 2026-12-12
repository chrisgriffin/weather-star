import { useEffect, useState } from "react"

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

/**
 * The page on screen, of `count`: it moves on every `pageMs`, and the left
 * and right arrow keys step back and forth, restarting the wait, unless the
 * press belongs to a field, a dialog or the browser.
 */
export function useCycle(count: number, pageMs = PAGE_MS): number {
  const [index, setIndex] = useState(0)
  const [stepped, setStepped] = useState(0)

  useEffect(() => {
    if (count < 2) return
    const timer = setInterval(() => setIndex(i => (i + 1) % count), pageMs)
    return () => clearInterval(timer)
  }, [count, pageMs, stepped])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const step = stepOf(event)
      if (!step || count < 1) return
      setIndex(i => (i + step + count) % count)
      setStepped(s => s + 1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [count])

  // Pages can disappear as data loads or fails; never point past the end.
  return count ? index % count : 0
}
