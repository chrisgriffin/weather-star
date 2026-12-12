import { ConditionIcon } from "../../components/condition-icon"
import type { ForecastDay } from "../weather/forecast"
import styles from "./extended-forecast.module.css"

const temperature = (value: number | null) => (value === null ? "--" : value)

/** The Extended Forecast: three days, each an icon, its words, Lo and Hi. */
export function ExtendedForecastPanel({ days }: { days: ForecastDay[] }) {
  return (
    <ul className={styles.days}>
      {days.map(day => (
        <li className={styles.day} key={day.name}>
          <p className={styles.name}>{day.name}</p>
          {day.sky && (
            <ConditionIcon
              className={styles.icon}
              condition={day.sky.condition}
              aria-hidden="true"
            />
          )}
          <p className={styles.words}>{day.shortForecast}</p>
          <dl className={styles.temperatures}>
            <div>
              <dt>Lo</dt>
              <dd>{temperature(day.low)}</dd>
            </div>
            <div>
              <dt>Hi</dt>
              <dd>{temperature(day.high)}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  )
}
