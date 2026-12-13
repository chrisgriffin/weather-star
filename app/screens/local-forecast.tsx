import type { Period } from "../weather/forecast"
import { wrap } from "../wrap"
import styles from "./local-forecast.module.css"

/** The broadcasts set 32 characters to a line and seven lines to a page. */
export const LINE_COLUMNS = 32
export const PAGE_LINES = 7

/** A starred alert has a star and a space at each end of its line. */
const ALERT_COLUMNS = LINE_COLUMNS - 4

/** One line of a page: an alert's, the forecast's, or blank (`text` empty). */
export interface ForecastLine {
  alert: boolean
  text: string
}

/**
 * A forecast period's words in capitals, as the screens it recalls set them,
 * headed by the active alerts, in pages of seven lines: a long forecast runs
 * onto further pages and is never cut off.
 */
export function forecastPages(period: Period, alerts: string[] = []) {
  const blank: ForecastLine = { alert: false, text: "" }
  const lines: ForecastLine[] = []
  for (const event of alerts) {
    for (const text of wrap(event.toUpperCase(), ALERT_COLUMNS))
      lines.push({ alert: true, text })
    lines.push(blank)
  }
  const words = `${period.name}...${period.detailedForecast}`.toUpperCase()
  for (const text of wrap(words, LINE_COLUMNS))
    lines.push({ alert: false, text })

  const pages: ForecastLine[][] = []
  for (let i = 0; i < lines.length; i += PAGE_LINES) {
    const page = lines.slice(i, i + PAGE_LINES)
    while (page.length && !page[0].text) page.shift()
    if (page.length) pages.push(page)
  }
  return pages
}

/** One page of the Local Forecast, from `forecastPages`. */
export function LocalForecastPanel({ lines }: { lines: ForecastLine[] }) {
  return (
    <div className={styles.forecast}>
      {lines.map((line, i) =>
        line.alert ? (
          <p className={styles.alert} key={i}>
            <span aria-hidden="true">*</span>
            <span>{line.text}</span>
            <span aria-hidden="true">*</span>
          </p>
        ) : (
          <p className={styles.line} key={i}>
            {line.text}
          </p>
        ),
      )}
    </div>
  )
}
