import { type ReactNode, useCallback } from "react"

import { BroadcastFrame } from "../components/broadcast-frame"
import { Clock } from "./clock"
import { LocationPicker } from "./location-picker"
import { CurrentConditionsPanel } from "./screens/current-conditions"
import { ExtendedForecastPanel } from "./screens/extended-forecast"
import {
  LocalForecastPanel,
  localForecastPages,
} from "./screens/local-forecast"
import { TRAVEL_PAGES, TravelForecastPanel } from "./screens/travel-forecast"
import { Stage } from "./stage"
import { useScreenCycle } from "./use-screen-cycle"
import {
  loadCurrentConditions,
  loadLocalForecast,
  loadTravelForecast,
} from "./weather/nws"
import { useLocation } from "./weather/use-location"
import { useWeather } from "./weather/use-weather"

/** Half an hour: the NWS issues a forecast a few times a day. */
const FORECAST_REFRESH_MS = 30 * 60 * 1000

interface Page {
  title: string
  subtitle: string
  ticker: string
  content: ReactNode
}

const pagesOf = (count: number) => Array.from({ length: count }, (_, i) => i)

/**
 * The local forecast screens in their broadcast order, a page at a time:
 * Current Conditions, Local Forecast, Extended Forecast, Travel Forecast.
 */
export function App() {
  const { location, choose, locateMe } = useLocation()

  const conditions = useWeather(
    useCallback(() => loadCurrentConditions(location), [location]),
  )
  const forecast = useWeather(
    useCallback(() => loadLocalForecast(location), [location]),
    FORECAST_REFRESH_MS,
  )
  const travel = useWeather(loadTravelForecast, FORECAST_REFRESH_MS)

  const now = conditions.status === "ready" ? conditions.data : null
  const place =
    now?.place ?? (forecast.status === "ready" ? forecast.data.place : null)
  const forecastFor = place ? `Forecast for ${place}` : "Local forecast"

  const pages: Page[] = [
    {
      title: "Current",
      subtitle: "Conditions",
      ticker: place ? `Conditions at ${place}` : "Local forecast",
      content: <CurrentConditionsPanel state={conditions} />,
    },
    ...pagesOf(localForecastPages(forecast)).map(page => ({
      title: "Local",
      subtitle: "Forecast",
      ticker: forecastFor,
      content: <LocalForecastPanel state={forecast} page={page} />,
    })),
    {
      title: "Extended",
      subtitle: "Forecast",
      ticker: forecastFor,
      content: <ExtendedForecastPanel state={forecast} />,
    },
    ...pagesOf(TRAVEL_PAGES).map(page => ({
      title: "Travel",
      subtitle: "Forecast",
      ticker: "Travel forecast for the nation's cities",
      content: <TravelForecastPanel state={travel} page={page} />,
    })),
  ]
  const shown = pages[useScreenCycle(pages.length)]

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
          title={shown.title}
          subtitle={shown.subtitle}
          clock={<Clock timeZone={now?.timeZone} />}
          ticker={<span>{shown.ticker}</span>}
        >
          {shown.content}
        </BroadcastFrame>
      </Stage>
      <LocationPicker onChoose={choose} onLocateMe={locateMe} />
    </>
  )
}
