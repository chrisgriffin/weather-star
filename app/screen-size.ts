import { createContext, useContext } from "react"

/** The 4:3 of a 1990s television: the least every screen is drawn at. */
export const SCREEN = { width: 640, height: 480 }

export interface ScreenSize {
  width: number
  height: number
}

/**
 * The size the screens are drawn at, in the frame's own pixels: 640 by 480
 * stretched to the window's shape, so the frame fills it (#112). The stage
 * sets it; outside one, the screens are 640 by 480.
 */
export const ScreenSizeContext = createContext<ScreenSize>(SCREEN)

export const useScreenSize = () => useContext(ScreenSizeContext)
