import { type CSSProperties, type ReactNode, useEffect, useState } from "react"

import { SCREEN, ScreenSizeContext } from "./screen-size"
import styles from "./stage.module.css"

/** The largest scale that fits a 640 by 480 screen inside a window this size. */
export function fitScale(width: number, height: number) {
  return Math.min(width / SCREEN.width, height / SCREEN.height)
}

/**
 * The screen for a window this size: drawn at the scale that fits 640 by
 * 480, and as wide and tall, in its own pixels, as the window then holds, so
 * it fills the window's shape rather than leaving bars beside a 4:3 (#112).
 */
export function fitScreen(width: number, height: number) {
  const scale = fitScale(width, height)
  return {
    scale,
    width: Math.max(SCREEN.width, Math.floor(width / scale)),
    height: Math.max(SCREEN.height, Math.floor(height / scale)),
  }
}

const windowScreen = () => fitScreen(window.innerWidth, window.innerHeight)

/** The screen for the window, following each resize. */
export function useWindowScreen() {
  const [screen, setScreen] = useState(windowScreen)
  useEffect(() => {
    const onResize = () => setScreen(windowScreen())
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])
  return screen
}

/** Centers the screen in the window, scaled to fill it. */
export function Stage({ children }: { children: ReactNode }) {
  const { scale, width, height } = useWindowScreen()
  const size = { width, height }
  return (
    <main className={styles.stage}>
      <div
        className={styles.fit}
        data-testid="stage-fit"
        style={{ width: width * scale, height: height * scale }}
      >
        <div
          className={styles.screen}
          data-testid="stage-screen"
          style={
            {
              scale: String(scale),
              "--screen-width": `${width}px`,
              "--screen-height": `${height}px`,
            } as CSSProperties
          }
        >
          <ScreenSizeContext value={size}>{children}</ScreenSizeContext>
        </div>
      </div>
    </main>
  )
}
