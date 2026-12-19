import { useEffect, useRef, useState } from "react"

/**
 * The least time the title card shows: its graphics come in over 2.8 seconds
 * (`title-card.module.css`), then hold, five seconds in all (#172).
 */
export const INTRO_MS = 5000

/**
 * Whether the title card is up: while `loading`, and for at least `holdMs`
 * after `loading` last turned true, so a fast load does not flash it.
 */
export function useIntro(loading: boolean, holdMs = INTRO_MS): boolean {
  const [held, setHeld] = useState(loading && holdMs > 0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    if (!loading) return
    clearTimeout(timer.current)
    setHeld(holdMs > 0)
    if (holdMs > 0) timer.current = setTimeout(() => setHeld(false), holdMs)
  }, [loading, holdMs])

  useEffect(() => () => clearTimeout(timer.current), [])

  return loading || held
}
