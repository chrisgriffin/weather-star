import { Button } from "../components/button"
import styles from "./dev-controls.module.css"

export interface DevControlsProps {
  /** The page on screen, from 0. */
  index: number
  count: number
  /** The page's key, "radar". */
  page: string
  paused: boolean
  /** Steps the cycle by -1 or 1. */
  onStep: (by: number) => void
  /** Pauses the cycle (true) or resumes it (false). */
  onPause: (paused: boolean) => void
}

/**
 * Development only: steps through the screens and holds the cycle on one,
 * in the window's corner opposite the place picker.
 */
export function DevControls({
  index,
  count,
  page,
  paused,
  onStep,
  onPause,
}: DevControlsProps) {
  return (
    <aside aria-label="Dev controls" className={styles.controls}>
      <Button
        size="sm"
        variant="outline"
        aria-label="Previous screen"
        onClick={() => onStep(-1)}
      >
        ◀
      </Button>
      <Button size="sm" variant="outline" onClick={() => onPause(!paused)}>
        {paused ? "Resume" : "Pause"}
      </Button>
      <Button
        size="sm"
        variant="outline"
        aria-label="Next screen"
        onClick={() => onStep(1)}
      >
        ▶
      </Button>
      <output className={styles.page}>
        {index + 1}/{count} {page}
      </output>
    </aside>
  )
}
