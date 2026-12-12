import { ConditionIcon } from "../../components/condition-icon"
import type { TravelCity } from "../weather/forecast"
import styles from "./travel-forecast.module.css"

const temperature = (value: number | null) => (value === null ? "--" : value)

/** One page of the Travel Forecast: cities, each an icon, a low and a high. */
export function TravelForecastPanel({ cities }: { cities: TravelCity[] }) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">
            <span className={styles.hidden}>City</span>
          </th>
          <th scope="col">
            <span className={styles.hidden}>Sky</span>
          </th>
          <th scope="col">Low</th>
          <th scope="col">High</th>
        </tr>
      </thead>
      <tbody>
        {cities.map(city => (
          <tr key={city.name}>
            <th scope="row" className={styles.city}>
              {city.name}
            </th>
            <td>
              {city.sky && (
                <ConditionIcon
                  className={styles.icon}
                  condition={city.sky.condition}
                  night={city.sky.night}
                />
              )}
            </td>
            <td>{temperature(city.low)}</td>
            <td>{temperature(city.high)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
