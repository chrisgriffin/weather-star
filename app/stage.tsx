import { type ReactNode, useEffect, useState } from "react"

import styles from "./stage.module.css"

/** The size every screen is drawn at: the 4:3 of a 1990s television. */
const SCREEN = { width: 640, height: 480 }

/** The largest scale that fits the screen inside a window of this size. */
export function fitScale(width: number, height: number) {
  return Math.min(width / SCREEN.width, height / SCREEN.height)
}

const windowScale = () => fitScale(window.innerWidth, window.innerHeight)

/** Centers a screen in the window and scales it to fit, letterboxed. */
export function Stage({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(windowScale)
  useEffect(() => {
    const onResize = () => setScale(windowScale())
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])
  return (
    <main className={styles.stage}>
      <div
        className={styles.fit}
        data-testid="stage-fit"
        style={{ width: SCREEN.width * scale, height: SCREEN.height * scale }}
      >
        <div className={styles.screen} style={{ scale: String(scale) }}>
          {children}
        </div>
      </div>
    </main>
  )
}
