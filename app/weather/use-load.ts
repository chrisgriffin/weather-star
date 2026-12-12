import { useEffect, useState } from "react"

import type { Location } from "./location"

export type LoadState<T> =
  | { status: "loading" }
  | { status: "ready"; data: T }
  | { status: "error"; message: string }

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

/** Ten minutes: stations report about hourly, and some more often. */
const REFRESH_MS = 10 * 60 * 1000

/**
 * Loads `load(location)` and reloads it every `refreshMs`. A failed reload
 * keeps the last good data on screen; a new location starts over. `load` is
 * an effect dependency, so pass a stable function.
 */
export function useLoad<T>(
  location: Location,
  load: (location: Location) => Promise<T>,
  refreshMs = REFRESH_MS,
): LoadState<T> {
  const [state, setState] = useState<LoadState<T>>({ status: "loading" })
  const { latitude, longitude } = location

  useEffect(() => {
    let cancelled = false
    const here = { latitude, longitude }
    setState({ status: "loading" })

    const refresh = () =>
      load(here).then(
        data => {
          if (!cancelled) setState({ status: "ready", data })
        },
        (error: unknown) => {
          if (cancelled) return
          setState(previous =>
            previous.status === "ready"
              ? previous
              : { status: "error", message: messageOf(error) },
          )
        },
      )

    void refresh()
    const timer = setInterval(() => void refresh(), refreshMs)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [latitude, longitude, load, refreshMs])

  return state
}
