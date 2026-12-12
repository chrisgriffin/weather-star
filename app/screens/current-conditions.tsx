import type { CurrentConditions } from "../weather/nws"
import type { ConditionsState } from "../weather/use-current-conditions"
import styles from "./current-conditions.module.css"

const MISSING = "N/A"

const degrees = (value: number | null) =>
  value === null ? MISSING : `${value}°`

function wind({ windDirection, windSpeed }: CurrentConditions) {
  if (windSpeed === null) return MISSING
  if (windSpeed === 0) return "Calm"
  return [windDirection, windSpeed].filter(v => v !== null).join(" ")
}

const ceiling = (feet: CurrentConditions["ceiling"]) => {
  if (feet === null) return MISSING
  if (feet === "unlimited") return "Unlimited"
  return `${feet.toLocaleString("en-US")} ft.`
}

const visibility = (miles: number | null) =>
  miles === null ? MISSING : `${miles} mi.`

const pressure = (inches: number | null) =>
  inches === null ? MISSING : inches.toFixed(2)

const humidity = (percent: number | null) =>
  percent === null ? MISSING : `${percent}%`

/** The Current Conditions screen's content, for the broadcast frame's panel. */
export function CurrentConditionsPanel({ state }: { state: ConditionsState }) {
  if (state.status === "loading")
    return <p className={styles.message}>Getting the latest observation…</p>
  if (state.status === "error")
    return (
      <div className={styles.message} role="alert">
        <p>Conditions unavailable</p>
        <p className={styles.detail}>{state.message}</p>
      </div>
    )

  const c = state.conditions
  const rows: [string, string][] = [
    ["Humidity", humidity(c.humidity)],
    ["Dewpoint", degrees(c.dewpoint)],
    ["Ceiling", ceiling(c.ceiling)],
    ["Visibility", visibility(c.visibility)],
    ["Pressure", pressure(c.pressure)],
  ]
  if (c.feelsLike) rows.push([c.feelsLike.label, degrees(c.feelsLike.value)])

  return (
    <div className={styles.conditions}>
      <div className={styles.now}>
        <p className={styles.temperature}>{degrees(c.temperature)}</p>
        <p>{c.description ?? MISSING}</p>
        <p>Wind: {wind(c)}</p>
        {c.windGust !== null && <p>Gusts to {c.windGust}</p>}
      </div>
      <div className={styles.readings}>
        <p className={styles.place}>{c.place}</p>
        <dl className={styles.list}>
          {rows.map(([label, value]) => (
            <div className={styles.row} key={label}>
              <dt>{label}:</dt>
              <dd className={styles.value}>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
