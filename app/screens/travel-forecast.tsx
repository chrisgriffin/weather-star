import { ConditionIcon } from "../../components/condition-icon"
import type { TravelCity } from "../weather/forecast"
import styles from "./travel-forecast.module.css"

const temperature = (value: number | null) => (value === null ? "--" : value)

/** One page of the Travel Forecast: cities, each an icon, a low and a high. */
export function TravelForecastPanel({ cities }: { cities: TravelCity[] }) {
  return (
    <div className={styles.travel}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">
              <span className={styles.hidden}>City</span>
            </th>
            <th scope="col" className={styles.sky}>
              <span className={styles.hidden}>Sky</span>
            </th>
            <th scope="col" className={styles.low}>
              Low
            </th>
            <th scope="col" className={styles.high}>
              High
            </th>
          </tr>
        </thead>
        <tbody>
          {cities.map(city => (
            <tr key={city.name}>
              <th scope="row" className={styles.city}>
                {city.name}
              </th>
              <td className={styles.picture}>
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
    </div>
  )
}
