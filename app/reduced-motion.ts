import { useSyncExternalStore } from "react"

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

const reducedMotion = () =>
  typeof window.matchMedia === "function"
    ? window.matchMedia(REDUCED_MOTION)
    : null

const prefersStill = () => reducedMotion()?.matches ?? false

/** Calls `onChange` whenever the reduced-motion setting changes. */
const watchStill = (onChange: () => void) => {
  const query = reducedMotion()
  if (typeof query?.addEventListener !== "function") return () => {}
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/** True while the viewer asks for reduced motion; follows the setting live. */
export const usePrefersStill = () =>
  useSyncExternalStore(watchStill, prefersStill)
