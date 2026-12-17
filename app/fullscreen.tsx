import { useEffect, useState } from "react"

import { Button } from "../components/button"
import { ExitFullscreenIcon, FullscreenIcon } from "./icons"

/**
 * Fullscreen for the whole page, beside Play/Pause: the expand icon, and the
 * collapse icon while fullscreen. A browser that cannot go fullscreen (an
 * iPhone's) gets no button.
 */
export function FullscreenButton() {
  const [full, setFull] = useState(() => Boolean(document.fullscreenElement))

  useEffect(() => {
    const sync = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener("fullscreenchange", sync)
    return () => document.removeEventListener("fullscreenchange", sync)
  }, [])

  if (!document.fullscreenEnabled) return null

  const label = full ? "Exit fullscreen" : "Fullscreen"
  return (
    <Button
      variant="ghost"
      aria-label={label}
      title={label}
      iconBefore={full ? <ExitFullscreenIcon /> : <FullscreenIcon />}
      onClick={() =>
        void (
          full
            ? document.exitFullscreen()
            : document.documentElement.requestFullscreen()
        ).catch(() => {})
      }
    />
  )
}
