import { useEffect, useState } from "react"

import type { Location } from "./location"
import { type CurrentConditions, loadCurrentConditions } from "./nws"

export type ConditionsState =
  | { status: "loading" }
  | { status: "ready"; conditions: CurrentConditions }
  | { status: "error"; message: string }

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

/** Ten minutes: stations report about hourly, and some more often. */
const REFRESH_MS = 10 * 60 * 1000

/**
 * Resolves the location once, loads its current conditions, and reloads them
 * every ten minutes. A failed reload keeps the last good conditions on screen.
 * `locate` and `load` are effect dependencies, so pass stable functions.
 */
export function useCurrentConditions(
  locate: () => Promise<Location>,
  load: (
    location: Location,
  ) => Promise<CurrentConditions> = loadCurrentConditions,
  refreshMs = REFRESH_MS,
): ConditionsState {
  const [state, setState] = useState<ConditionsState>({ status: "loading" })

  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setInterval> | undefined

    const refresh = (location: Location) =>
      load(location).then(
        conditions => {
          if (!cancelled) setState({ status: "ready", conditions })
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

    locate().then(
      location => {
        if (cancelled) return
        void refresh(location)
        timer = setInterval(() => void refresh(location), refreshMs)
      },
      (error: unknown) => {
        if (!cancelled) setState({ status: "error", message: messageOf(error) })
      },
    )

    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [locate, load, refreshMs])

  return state
}
