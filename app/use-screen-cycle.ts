import { useEffect, useState } from "react"

/** About ten seconds a page, as the broadcasts turned them over. */
const PAGE_MS = 10_000

/** Typing into a field moves its caret, never the screens. */
const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))

/**
 * Which of `count` pages is showing: the next one every `pageMs`, wrapping,
 * and ArrowRight or ArrowLeft steps forward or back and restarts the page's
 * time.
 */
export function useScreenCycle(count: number, pageMs = PAGE_MS) {
  const [step, setStep] = useState({ index: 0, at: 0 })

  useEffect(() => {
    const timer = setInterval(
      () => setStep(s => ({ index: s.index + 1, at: s.at })),
      pageMs,
    )
    return () => clearInterval(timer)
  }, [pageMs, step.at])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (isTyping(event.target)) return
      const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
      if (!by) return
      event.preventDefault()
      setStep(s => ({ index: s.index + by, at: s.at + 1 }))
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return ((step.index % count) + count) % count
}
