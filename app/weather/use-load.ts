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
 * The waits before each retry of a load that has no data yet: 15 seconds,
 * then 30, then every 60 until one succeeds.
 */
const RETRY_MS = [15_000, 30_000, 60_000] as const

/**
 * Loads `load(location)` and reloads it every `refreshMs`. Until a load
 * succeeds, a failure shows its error and tries again after each of
 * `RETRY_MS`, holding at the last; a failed reload keeps the last good data
 * on screen and waits the usual `refreshMs`. A new location starts over.
 * `load` is an effect dependency, so pass a stable function.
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
    let timer: ReturnType<typeof setTimeout> | undefined
    let hasData = false
    let failures = 0
    const here = { latitude, longitude }
    setState({ status: "loading" })

    const run = () => {
      void load(here).then(
        data => {
          if (cancelled) return
          hasData = true
          failures = 0
          setState({ status: "ready", data })
          timer = setTimeout(run, refreshMs)
        },
        (error: unknown) => {
          if (cancelled) return
          if (hasData) {
            timer = setTimeout(run, refreshMs)
            return
          }
          setState({ status: "error", message: messageOf(error) })
          const wait = RETRY_MS[Math.min(failures, RETRY_MS.length - 1)]
          failures += 1
          timer = setTimeout(run, wait)
        },
      )
    }

    run()
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [latitude, longitude, load, refreshMs])

  return state
}
