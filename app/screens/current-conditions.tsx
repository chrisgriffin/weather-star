import {
  CONDITION_LABELS,
  ConditionIcon,
} from "../../components/condition-icon"
import type { CurrentConditions } from "../weather/nws"
import type { LoadState } from "../weather/use-load"
import styles from "./current-conditions.module.css"
import { Status } from "./status"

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

const TREND_ARROWS = { rising: "↑", falling: "↓", steady: "" }

const pressure = ({ pressure, pressureTrend }: CurrentConditions) =>
  pressure === null
    ? MISSING
    : `${pressure.toFixed(2)}${pressureTrend ? TREND_ARROWS[pressureTrend] : ""}`

/** The station's own words for the sky, else the icon's. */
const sky = ({ description, sky }: CurrentConditions) =>
  description ??
  (sky ? CONDITION_LABELS[sky.condition][sky.night ? 1 : 0] : MISSING)

/**
 * The left column is 244px across: 19 characters of its 30px text, 24 of
 * 24px. The sky's words take one line of their 42px row, set smaller when
 * they run past 19, and end in an ellipsis past 24 rather than spill.
 */
const SKY_COLUMNS = 19
const skySize = (words: string) =>
  words.length > SKY_COLUMNS ? "small" : undefined

const humidity = (percent: number | null) =>
  percent === null ? MISSING : `${percent}%`

/** The Current Conditions screen's content, for the broadcast frame's panel. */
export function CurrentConditionsPanel({
  state,
}: {
  state: LoadState<CurrentConditions>
}) {
  if (state.status !== "ready")
    return (
      <Status
        state={state}
        loading="Getting the latest observation…"
        unavailable="Conditions unavailable"
      />
    )

  const c = state.data
  const rows: [string, string][] = [
    ["Humidity", humidity(c.humidity)],
    ["Dewpoint", degrees(c.dewpoint)],
    ["Ceiling", ceiling(c.ceiling)],
    ["Visibility", visibility(c.visibility)],
    ["Pressure", pressure(c)],
  ]
  if (c.feelsLike) rows.push([c.feelsLike.label, degrees(c.feelsLike.value)])

  return (
    <div className={styles.conditions}>
      <div className={styles.now}>
        <p className={styles.temperature}>{degrees(c.temperature)}</p>
        <p className={styles.sky} data-size={skySize(sky(c))}>
          {sky(c)}
        </p>
        {c.sky && (
          <ConditionIcon
            className={styles.icon}
            condition={c.sky.condition}
            night={c.sky.night}
            aria-hidden="true"
          />
        )}
        <p className={styles.wind}>Wind: {wind(c)}</p>
        {c.windGust !== null && (
          <p className={styles.gusts}>Gusts to {c.windGust}</p>
        )}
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
