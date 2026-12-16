import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useMemo,
  useState,
} from "react"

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

/**
 * How long the window holds still before the screen takes its new size. A
 * drag fires a resize at every pixel; re-laying the screens on each would
 * refetch the radar and re-page the forecast all the way through it (#112).
 */
export const RESIZE_SETTLE_MS = 200

/**
 * The screen for the window, following each resize: the scale at once, so
 * the frame tracks the drag, and the size it is drawn at once the window
 * settles.
 */
export function useWindowScreen() {
  const [scale, setScale] = useState(() => windowScreen().scale)
  const [size, setSize] = useState(() => {
    const { width, height } = windowScreen()
    return { width, height }
  })
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const onResize = () => {
      setScale(windowScreen().scale)
      clearTimeout(timer)
      timer = setTimeout(() => {
        const { width, height } = windowScreen()
        setSize(was =>
          was.width === width && was.height === height
            ? was
            : { width, height },
        )
      }, RESIZE_SETTLE_MS)
    }
    window.addEventListener("resize", onResize)
    return () => {
      clearTimeout(timer)
      window.removeEventListener("resize", onResize)
    }
  }, [])
  return { scale, ...size }
}

/** Centers the screen in the window, scaled to fill it. */
export function Stage({ children }: { children: ReactNode }) {
  const { scale, width, height } = useWindowScreen()
  const size = useMemo(() => ({ width, height }), [width, height])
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
