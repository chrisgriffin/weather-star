import { useEffect, useState } from "react"

export type WeatherState<T> =
  | { status: "loading" }
  | { status: "ready"; data: T }
  | { status: "error"; message: string }

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

/** Ten minutes: stations report about hourly, and some more often. */
const REFRESH_MS = 10 * 60 * 1000

/**
 * Runs `load`, then again every `refreshMs`. A failed reload keeps the last
 * good data on screen. A new `load` (a new place) starts over from loading,
 * so one place's weather never shows under another's; pass a stable one.
 */
export function useWeather<T>(
  load: () => Promise<T>,
  refreshMs = REFRESH_MS,
): WeatherState<T> {
  const [state, setState] = useState<{
    load: () => Promise<T>
    value: WeatherState<T>
  }>({ load, value: { status: "loading" } })

  // A new loader shows loading at once, before its effect has run.
  if (state.load !== load) setState({ load, value: { status: "loading" } })

  useEffect(() => {
    let cancelled = false
    const refresh = () =>
      load().then(
        data => {
          if (!cancelled) setState({ load, value: { status: "ready", data } })
        },
        (error: unknown) => {
          if (cancelled) return
          setState(previous =>
            previous.value.status === "ready"
              ? previous
              : { load, value: { status: "error", message: messageOf(error) } },
          )
        },
      )
    void refresh()
    const timer = setInterval(() => void refresh(), refreshMs)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [load, refreshMs])

  return state.value
}
