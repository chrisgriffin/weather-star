import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react"

import { CrtSignal } from "./crt-signal"
import { useHumBar } from "./hum-bar"
import { usePrefersStill } from "./reduced-motion"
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

/**
 * The strip along the window's foot kept clear of the screen, where the
 * footer's credit sits, so it never covers the bar (#127). `footer.module.css`
 * fits the footer inside it; `stage.test.tsx` holds the two together.
 */
export const FOOTER_STRIP = 48

/**
 * The window's height less the footer's strip: what the screen may fill. A
 * window no taller than the strip still leaves a pixel, so the scale stays
 * positive rather than flipping or zeroing the screen.
 */
const roomHeight = () => Math.max(1, window.innerHeight - FOOTER_STRIP)

const windowScreen = () => fitScreen(window.innerWidth, roomHeight())

/**
 * How long the window holds still before the screen takes its new size. A
 * drag fires a resize at every pixel; re-laying the screens on each would
 * refetch the radar and re-page the forecast all the way through it (#112).
 */
export const RESIZE_SETTLE_MS = 200

/**
 * The scale that fits a screen of this size inside the window as it is now.
 * While a resize settles the screen keeps its old size, so its scale is the
 * one that fits that size, never the settled one, and the frame never
 * outgrows the window or leaves its edges clipped (#112).
 */
export function holdScale(
  size: { width: number; height: number },
  width: number,
  height: number,
) {
  return Math.min(width / size.width, height / size.height)
}

/**
 * The screen for the window, following each resize: a scale that fits the
 * window at once, so the frame tracks the drag, and the size it is drawn at
 * once the window settles.
 */
export function useWindowScreen() {
  const [screen, setScreen] = useState(windowScreen)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const onResize = () => {
      setScreen(was => {
        const scale = holdScale(was, window.innerWidth, roomHeight())
        return scale === was.scale ? was : { ...was, scale }
      })
      clearTimeout(timer)
      timer = setTimeout(() => {
        const next = windowScreen()
        setScreen(was =>
          was.width === next.width && was.height === next.height
            ? was.scale === next.scale
              ? was
              : { ...was, scale: next.scale }
            : next,
        )
      }, RESIZE_SETTLE_MS)
    }
    window.addEventListener("resize", onResize)
    return () => {
      clearTimeout(timer)
      window.removeEventListener("resize", onResize)
    }
  }, [])
  return screen
}

/**
 * Centers the screen in the window above the footer's strip, scaled to fill
 * that, and lays a CRT's
 * picture over it: scanlines, a tube's darkened edges and a faint band
 * rolling down, which takes no clicks and which assistive technology skips;
 * the picture comes on as a CRT's did, a point, then a line, then the whole.
 */
export function Stage({
  children,
  crt = true,
}: {
  children: ReactNode
  /** Lays the CRT's picture over the screen; the Settings panel turns it off. */
  crt?: boolean
}) {
  const { scale, width, height } = useWindowScreen()
  const size = useMemo(() => ({ width, height }), [width, height])
  const hum = useRef<HTMLDivElement>(null)
  const waver = useRef<HTMLDivElement>(null)
  useHumBar(hum, waver, usePrefersStill() || !crt)
  const signal = `crt-signal-${useId().replace(/:/g, "")}`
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
              "--screen-scale": String(scale),
              "--screen-width": `${width}px`,
              "--screen-height": `${height}px`,
            } as CSSProperties
          }
        >
          <div
            className={styles.signal}
            data-testid="signal"
            style={crt ? { filter: `url(#${signal})` } : undefined}
          >
            <div
              className={
                crt ? `${styles.picture} ${styles.powerOn}` : styles.picture
              }
              data-testid="picture"
            >
              <ScreenSizeContext value={size}>{children}</ScreenSizeContext>
            </div>
          </div>
          {crt && (
            <>
              <CrtSignal id={signal} />
              <div
                className={styles.mask}
                data-testid="crt-mask"
                aria-hidden="true"
              />
              <div className={styles.crt} data-testid="crt" aria-hidden="true">
                <div ref={hum} className={styles.hum} data-testid="hum">
                  <div ref={waver} className={styles.humWaver}>
                    <div className={styles.humStreaks} />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  )
}
