import { ConditionIcon } from "../../components/condition-icon"
import { TRAVEL_CITIES, type TravelCity } from "../weather/nws"
import type { WeatherState } from "../weather/use-weather"
import { ScreenMessage } from "./screen-message"
import styles from "./travel-forecast.module.css"

/** Cities on one page. */
const TRAVEL_PAGE_SIZE = 4

/** The screen's page count: the fixed cities, four to a page. */
export const TRAVEL_PAGES = Math.ceil(TRAVEL_CITIES.length / TRAVEL_PAGE_SIZE)

const MISSING = "N/A"

const degrees = (value: number | null) =>
  value === null ? MISSING : `${value}`

/** One page of the fixed US cities, each with an icon, a low and a high. */
export function TravelForecastPanel({
  state,
  page,
}: {
  state: WeatherState<TravelCity[]>
  page: number
}) {
  if (state.status === "loading")
    return <ScreenMessage>Getting the travel forecast…</ScreenMessage>
  if (state.status === "error")
    return (
      <ScreenMessage error={state.message}>Forecast unavailable</ScreenMessage>
    )

  const cities = state.data.slice(
    page * TRAVEL_PAGE_SIZE,
    (page + 1) * TRAVEL_PAGE_SIZE,
  )
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col" className={styles.city}>
            City
          </th>
          <th scope="col">Sky</th>
          <th scope="col">Lo</th>
          <th scope="col">Hi</th>
        </tr>
      </thead>
      <tbody>
        {cities.map(city => (
          <tr key={city.name}>
            <th scope="row" className={styles.city}>
              {city.name}
            </th>
            <td>
              {city.sky ? (
                <ConditionIcon
                  className={styles.icon}
                  condition={city.sky.condition}
                  night={city.sky.night}
                />
              ) : (
                MISSING
              )}
            </td>
            <td>{degrees(city.low)}</td>
            <td>{degrees(city.high)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
