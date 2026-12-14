import {
  CONDITION_LABELS,
  ConditionIcon,
} from "../../components/condition-icon"
import type { Units } from "../settings"
import * as display from "../weather/display"
import type { CurrentConditions } from "../weather/nws"
import type { LoadState } from "../weather/use-load"
import styles from "./current-conditions.module.css"
import { Status } from "./status"

const MISSING = "N/A"

const degrees = (value: number | null, units: Units) =>
  value === null ? MISSING : `${display.temperature(value, units)}°`

function wind({ windDirection, windSpeed }: CurrentConditions, units: Units) {
  if (windSpeed === null) return MISSING
  if (display.speed(windSpeed, units) === 0) return "Calm"
  return [windDirection, display.speed(windSpeed, units)]
    .filter(v => v !== null)
    .join(" ")
}

const ceiling = (feet: CurrentConditions["ceiling"], units: Units) => {
  if (feet === null) return MISSING
  if (feet === "unlimited") return "Unlimited"
  return display.height(feet, units)
}

const visibility = (miles: number | null, units: Units) =>
  miles === null ? MISSING : display.distance(miles, units)

const TREND_ARROWS = { rising: "↑", falling: "↓", steady: "" }

const pressure = (
  { pressure, pressureTrend }: CurrentConditions,
  units: Units,
) =>
  pressure === null
    ? MISSING
    : `${display.pressure(pressure, units)}${pressureTrend ? TREND_ARROWS[pressureTrend] : ""}`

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
  units = "imperial",
}: {
  state: LoadState<CurrentConditions>
  units?: Units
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
    ["Dewpoint", degrees(c.dewpoint, units)],
    ["Ceiling", ceiling(c.ceiling, units)],
    ["Visibility", visibility(c.visibility, units)],
    ["Pressure", pressure(c, units)],
  ]
  if (c.feelsLike)
    rows.push([c.feelsLike.label, degrees(c.feelsLike.value, units)])

  return (
    <div className={styles.conditions}>
      <div className={styles.now}>
        <p className={styles.temperature}>{degrees(c.temperature, units)}</p>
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
        <p className={styles.wind}>Wind: {wind(c, units)}</p>
        {c.windGust !== null && (
          <p className={styles.gusts}>
            Gusts to {display.speed(c.windGust, units)}
          </p>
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
