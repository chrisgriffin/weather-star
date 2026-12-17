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

/** How long one load may take before it counts as failed. */
const LOAD_TIMEOUT_MS = 30_000

/**
 * Loads `load(location)` and reloads it every `refreshMs`. A load that has
 * not settled after `LOAD_TIMEOUT_MS` fails, and its late result is ignored.
 * Until a load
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
    let deadline: ReturnType<typeof setTimeout> | undefined
    let hasData = false
    let failures = 0
    const here = { latitude, longitude }
    setState({ status: "loading" })

    const run = () => {
      const timedOut = new Promise<never>((_, reject) => {
        deadline = setTimeout(() => {
          reject(
            new Error(`No answer in ${String(LOAD_TIMEOUT_MS / 1000)} seconds`),
          )
        }, LOAD_TIMEOUT_MS)
      })
      // The race settles once, so a timed-out load's late result is dropped.
      void Promise.race([load(here), timedOut]).then(
        data => {
          clearTimeout(deadline)
          if (cancelled) return
          hasData = true
          failures = 0
          setState({ status: "ready", data })
          timer = setTimeout(run, refreshMs)
        },
        (error: unknown) => {
          clearTimeout(deadline)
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
      clearTimeout(deadline)
    }
  }, [latitude, longitude, load, refreshMs])

  return state
}
