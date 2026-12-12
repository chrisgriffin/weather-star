import { useEffect, useState } from "react"

/** About as long as each screen held on the broadcasts it recalls. */
const PAGE_MS = 10_000

/**
 * The page on screen, of `count`: it moves on every `pageMs`, and the left
 * and right arrow keys step back and forth, restarting the wait.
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
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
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
