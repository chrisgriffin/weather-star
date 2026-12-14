import { ConditionIcon } from "../../components/condition-icon"
import type { Units } from "../settings"
import * as display from "../weather/display"
import type { ForecastDay } from "../weather/forecast"
import { wrap } from "../wrap"
import styles from "./extended-forecast.module.css"

const temperature = (value: number | null, units: Units) =>
  value === null ? "--" : display.temperature(value, units)

/**
 * The sizes a day's words are set at, largest first, each with the lines and
 * characters a column's words row holds at it: two lines of ten large, as
 * the broadcasts set them, then three of fifteen at 24px, then four of
 * twenty-one at 18px. The words take the largest that holds them whole.
 */
const WORD_SIZES = [
  { size: undefined, columns: 10, lines: 2 },
  { size: "small", columns: 15, lines: 3 },
  { size: "smaller", columns: 21, lines: 4 },
] as const

const fits = (words: string, columns: number, lines: number) =>
  wrap(words, columns).length <= lines &&
  words.split(/\s+/).every(word => word.length <= columns)

/** The size `words` are set at: the largest that holds them whole. */
const wordSize = (words: string) =>
  (
    WORD_SIZES.find(({ columns, lines }) => fits(words, columns, lines)) ??
    WORD_SIZES[WORD_SIZES.length - 1]
  ).size

/** The Extended Forecast: three days, each an icon, its words, Lo and Hi. */
export function ExtendedForecastPanel({
  days,
  units = "imperial",
}: {
  days: ForecastDay[]
  units?: Units
}) {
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
          <p className={styles.words} data-size={wordSize(day.shortForecast)}>
            {day.shortForecast}
          </p>
          <dl className={styles.temperatures}>
            <div className={styles.low}>
              <dt>Lo</dt>
              <dd>{temperature(day.low, units)}</dd>
            </div>
            <div>
              <dt>Hi</dt>
              <dd>{temperature(day.high, units)}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  )
}
