import { ConditionIcon } from "../../components/condition-icon"
import type { ForecastDay } from "../weather/forecast"
import { wrap } from "../wrap"
import styles from "./extended-forecast.module.css"

const temperature = (value: number | null) => (value === null ? "--" : value)

/** A column holds two lines of ten large characters, as the broadcasts set
 *  a day's words; longer words are set smaller so none are cut off. */
const WORD_COLUMNS = 10
const WORD_LINES = 2
const fitsLarge = (words: string) =>
  wrap(words, WORD_COLUMNS).length <= WORD_LINES &&
  words.split(/\s+/).every(word => word.length <= WORD_COLUMNS)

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
          <p
            className={styles.words}
            data-size={fitsLarge(day.shortForecast) ? undefined : "small"}
          >
            {day.shortForecast}
          </p>
          <dl className={styles.temperatures}>
            <div className={styles.low}>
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
