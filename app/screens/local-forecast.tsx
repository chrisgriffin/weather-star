import type { Period } from "../weather/forecast"
import styles from "./local-forecast.module.css"

/**
 * One page of the Local Forecast: a forecast period's words in capitals, as
 * the screens it recalls set them, headed by the active alerts on the first.
 */
export function LocalForecastPanel({
  period,
  alerts = [],
}: {
  period: Period
  alerts?: string[]
}) {
  return (
    <div className={styles.forecast}>
      {alerts.map(event => (
        <p className={styles.alert} key={event}>
          * {event.toUpperCase()} *
        </p>
      ))}
      <p className={styles.text}>
        {period.name.toUpperCase()}...{period.detailedForecast.toUpperCase()}
      </p>
    </div>
  )
}
