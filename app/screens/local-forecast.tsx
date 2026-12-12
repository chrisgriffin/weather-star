import type { LocalForecast } from "../weather/nws"
import type { WeatherState } from "../weather/use-weather"
import styles from "./local-forecast.module.css"
import { ScreenMessage } from "./screen-message"

/** How many forecast periods the screen shows, one a page. */
const LOCAL_PERIODS = 3

/** The screen's page count: one per period it will show, and one while loading. */
export function localForecastPages(state: WeatherState<LocalForecast>) {
  if (state.status !== "ready") return 1
  return Math.max(1, Math.min(LOCAL_PERIODS, state.data.periods.length))
}

/**
 * One period of the NWS forecast in capitals, "TONIGHT...MOSTLY CLOUDY",
 * headed by the event of every alert in effect for the point.
 */
export function LocalForecastPanel({
  state,
  page,
}: {
  state: WeatherState<LocalForecast>
  page: number
}) {
  if (state.status === "loading")
    return <ScreenMessage>Getting the local forecast…</ScreenMessage>
  if (state.status === "error")
    return (
      <ScreenMessage error={state.message}>Forecast unavailable</ScreenMessage>
    )

  const { alerts, periods } = state.data
  const period = periods[page]
  if (!period) return <ScreenMessage>No forecast for this period</ScreenMessage>
  return (
    <div className={styles.forecast}>
      {alerts.length > 0 && (
        <p className={styles.alert}>
          {alerts.map(event => event.toUpperCase()).join(" · ")}
        </p>
      )}
      <p className={styles.text}>
        {`${period.name}...${period.detailedForecast}`.toUpperCase()}
      </p>
    </div>
  )
}
