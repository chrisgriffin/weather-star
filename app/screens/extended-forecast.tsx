import { ConditionIcon } from "../../components/condition-icon"
import { extendedDays, type LocalForecast } from "../weather/nws"
import type { WeatherState } from "../weather/use-weather"
import styles from "./extended-forecast.module.css"
import { ScreenMessage } from "./screen-message"

const MISSING = "N/A"

const degrees = (value: number | null) =>
  value === null ? MISSING : `${value}`

/** The three days after today: the weekday, an icon, the short forecast, the low and the high. */
export function ExtendedForecastPanel({
  state,
}: {
  state: WeatherState<LocalForecast>
}) {
  if (state.status === "loading")
    return <ScreenMessage>Getting the extended forecast…</ScreenMessage>
  if (state.status === "error")
    return (
      <ScreenMessage error={state.message}>Forecast unavailable</ScreenMessage>
    )

  const days = extendedDays(state.data.periods)
  if (!days.length) return <ScreenMessage>No extended forecast</ScreenMessage>
  return (
    <ul className={styles.days}>
      {days.map(day => (
        <li className={styles.day} key={day.day}>
          <h2 className={styles.name}>{day.day}</h2>
          {day.sky ? (
            <ConditionIcon
              className={styles.icon}
              condition={day.sky.condition}
              night={day.sky.night}
              aria-hidden="true"
            />
          ) : (
            <span className={styles.icon} />
          )}
          <p className={styles.short}>{day.shortForecast}</p>
          <dl className={styles.temperatures}>
            <div>
              <dt className={styles.label}>Lo</dt>
              <dd>{degrees(day.low)}</dd>
            </div>
            <div>
              <dt className={styles.label}>Hi</dt>
              <dd>{degrees(day.high)}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  )
}
