import type { ReactNode } from "react"

import { BroadcastFrame } from "../components/broadcast-frame"
import { Clock } from "./clock"
import { useCycle } from "./cycle"
import { LocationPicker } from "./location-picker"
import { CurrentConditionsPanel } from "./screens/current-conditions"
import { ExtendedForecastPanel } from "./screens/extended-forecast"
import { LocalForecastPanel } from "./screens/local-forecast"
import { Status } from "./screens/status"
import { TravelForecastPanel } from "./screens/travel-forecast"
import { Stage } from "./stage"
import { extendedDays, loadForecast, loadTravel } from "./weather/forecast"
import { browserStorage, DEFAULT_LOCATION } from "./weather/location"
import { type CurrentConditions, loadCurrentConditions } from "./weather/nws"
import { useLoad } from "./weather/use-load"
import { useLocation } from "./weather/use-location"

/** One page of the cycle: what the frame's header, panel and bar show. */
interface Page {
  key: string
  title: string
  subtitle?: string
  panel: ReactNode
  ticker?: string
}

/** The Local Forecast's pages: today, tonight and tomorrow, one each. */
const LOCAL_PERIODS = 3
/** Travel cities to a page, as the broadcasts showed them. */
const CITIES_PER_PAGE = 4
/** Travel forecasts change slowly; half an hour between reloads. */
const TRAVEL_REFRESH_MS = 30 * 60 * 1000

/** The travel cities are fixed, so their loader ignores the location. */
const loadTravelCities = () => loadTravel()

const chunks = <T,>(items: T[], size: number) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
    items.slice(i * size, i * size + size),
  )

/** The bar under the forecast screens: the current humidity and dewpoint. */
const readings = (c: CurrentConditions | null) =>
  c && c.humidity !== null && c.dewpoint !== null
    ? `Humidity: ${c.humidity}%   Dewpoint: ${c.dewpoint}°F`
    : "Local forecast"

const weekday = (timeZone: string | null | undefined) =>
  new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: timeZone ?? undefined,
  }).format(new Date())

/**
 * The local forecast, cycling as the broadcasts did: Current Conditions,
 * Local Forecast, Extended Forecast and Travel Forecast, for the place the
 * viewer chose, the browser's position, or the default.
 */
export function App() {
  const place = useLocation(
    window.location.search,
    browserStorage(),
    navigator.geolocation,
  )
  const current = useLoad(place.location, loadCurrentConditions)
  const forecast = useLoad(place.location, loadForecast)
  const travel = useLoad(DEFAULT_LOCATION, loadTravelCities, TRAVEL_REFRESH_MS)

  const conditions = current.status === "ready" ? current.data : null
  const ticker = readings(conditions)
  const city = (
    forecast.status === "ready" ? forecast.data.place : conditions?.place
  )?.split(",")[0]

  const pages: Page[] = [
    {
      key: "current",
      title: "Current",
      subtitle: "Conditions",
      panel: <CurrentConditionsPanel state={current} />,
      ticker: conditions ? `Conditions at ${conditions.place}` : undefined,
    },
  ]

  if (forecast.status === "ready") {
    const { periods, alerts } = forecast.data
    periods.slice(0, LOCAL_PERIODS).forEach((period, i) =>
      pages.push({
        key: `local-${period.name}`,
        title: "Local",
        subtitle: "Forecast",
        panel: <LocalForecastPanel period={period} alerts={i ? [] : alerts} />,
        ticker,
      }),
    )
    pages.push({
      key: "extended",
      title: city ?? "Extended",
      subtitle: city ? "Extended Forecast" : "Forecast",
      panel: <ExtendedForecastPanel days={extendedDays(periods)} />,
      ticker,
    })
  } else {
    pages.push({
      key: "local",
      title: "Local",
      subtitle: "Forecast",
      panel: (
        <Status
          state={forecast}
          loading="Getting the forecast…"
          unavailable="Forecast unavailable"
        />
      ),
      ticker,
    })
  }

  if (travel.status === "ready")
    chunks(travel.data, CITIES_PER_PAGE).forEach((cities, i) =>
      pages.push({
        key: `travel-${i}`,
        title: "Travel Forecast",
        subtitle: `For ${weekday(conditions?.timeZone)}`,
        panel: <TravelForecastPanel cities={cities} />,
        ticker,
      }),
    )

  const page = pages[useCycle(pages.length)]

  return (
    <>
      <Stage>
        <BroadcastFrame
          logo={
            <>
              Your
              <br />
              Logo
              <br />
              Here
            </>
          }
          title={page.title}
          subtitle={page.subtitle}
          clock={<Clock timeZone={conditions?.timeZone} />}
          ticker={page.ticker ?? "Local forecast"}
        >
          {page.panel}
        </BroadcastFrame>
      </Stage>
      <aside aria-label="Location">
        <LocationPicker
          onChoose={place.choose}
          onAskBrowser={place.askBrowser}
        />
      </aside>
    </>
  )
}
