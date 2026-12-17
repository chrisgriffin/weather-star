import { type ReactNode, useMemo, useState } from "react"
import { createPortal } from "react-dom"

import { BroadcastFrame } from "../components/broadcast-frame"
import { Clock } from "./clock"
import { useCycle } from "./cycle"
import { DevControls } from "./dev-controls"
import { Footer } from "./footer"
import { FullscreenButton } from "./fullscreen"
import { INTRO_MS, useIntro } from "./intro"
import { loadRadarCities } from "./radar/cities"
import { CurrentConditionsPanel } from "./screens/current-conditions"
import { ExtendedForecastPanel } from "./screens/extended-forecast"
import { Logo } from "./logo"
import {
  columnsFor,
  LocalForecastPanel,
  forecastPages,
} from "./screens/local-forecast"
import { LocalRadarPanel, RadarLegend } from "./screens/local-radar"
import { Status } from "./screens/status"
import { TitleCard } from "./screens/title-card"
import { TravelForecastPanel } from "./screens/travel-forecast"
import { ScreenGuard } from "./screen-guard"
import { type Settings, useSettings } from "./settings"
import { useMusic } from "./music"
import { MusicButton } from "./music-button"
import { SettingsPanel } from "./settings-panel"
import { Stage, useWindowScreen } from "./stage"
import { conditionLines, Ticker, useTickerState } from "./ticker"
import {
  extendedDays,
  type Forecast,
  loadForecast,
  loadTravel,
} from "./weather/forecast"
import {
  browserStorage,
  DEFAULT_LOCATION,
  type Location,
} from "./weather/location"
import { type CurrentConditions, loadCurrentConditions } from "./weather/nws"
import { type LoadState, useLoad } from "./weather/use-load"
import { useLocation } from "./weather/use-location"

/** One page of the cycle: what the frame's header, panel and bar show. */
interface Page {
  key: string
  title: string
  subtitle?: string
  /** What the bar runs under this page: condition lines, or the ads. */
  bar?: "conditions"
  /** The content runs edge to edge, with no panel around it: a map. */
  bleed?: boolean
  /** The radar's own header, and no bar. */
  tone?: "radar"
  /** The title's first line is the place's name. */
  lead?: boolean
  panel: ReactNode
}

/** The Local Forecast's pages: today, tonight and tomorrow, one each. */
const LOCAL_PERIODS = 3
/** Travel cities to a page, as the broadcasts showed them. */
const CITIES_PER_PAGE = 4
/** Travel forecasts change slowly; half an hour between reloads. */
const TRAVEL_REFRESH_MS = 30 * 60 * 1000

/** The travel cities are fixed, so their loader ignores the location. */
const loadTravelCities = () => loadTravel()

/** The forecast with its words in metric, for the metric setting. */
const loadMetricForecast = (location: Location) =>
  loadForecast(location, fetch, "metric")

/** No metric forecast is asked for under imperial. */
const noForecast = () => Promise.resolve(null)

/**
 * The forecast the screens show: the metric one once it is in, else the
 * imperial one, which stays loaded so switching units never drops a good
 * forecast to "loading" or, when the metric request fails, to unavailable
 * (#94).
 */
function shownForecast(
  imperial: LoadState<Forecast>,
  metric: LoadState<Forecast | null>,
): LoadState<Forecast> {
  return metric.status === "ready" && metric.data
    ? { status: "ready", data: metric.data }
    : imperial
}

const chunks = <T,>(items: T[], size: number) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
    items.slice(i * size, i * size + size),
  )

const weekday = (timeZone: string | null | undefined) =>
  new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: timeZone ?? undefined,
  }).format(new Date())

/**
 * The pages in turn, in the broadcast frame. Mounted after the title card,
 * so the cycle always starts on Current Conditions.
 */
function Rotation({
  pages,
  conditions,
  settings,
  dev,
}: {
  pages: Page[]
  conditions: CurrentConditions | null
  settings: Settings
  dev: boolean
}) {
  const [paused, setPaused] = useState(false)
  const { index, step } = useCycle(
    pages.map(p => p.key),
    undefined,
    paused,
  )
  const page = pages[index]
  // Held here, not in the bar, which the radar's screen unmounts.
  const ticker = useTickerState()
  return (
    <>
      <BroadcastFrame
        logo={<Logo />}
        title={page.title}
        subtitle={page.subtitle}
        clock={
          page.tone === "radar" ? (
            <RadarLegend />
          ) : (
            <Clock
              timeZone={conditions?.timeZone}
              hour12={settings.clock === "12"}
            />
          )
        }
        bleed={page.bleed}
        tone={page.tone}
        lead={page.lead}
        ticker={
          <Ticker
            mode={page.bar ?? "ads"}
            lines={conditions ? conditionLines(conditions, settings.units) : []}
            state={ticker}
          />
        }
      >
        {page.panel}
      </BroadcastFrame>
      {/* Out of the scaled stage, so it sits in the window's corner. */}
      {dev &&
        createPortal(
          <DevControls
            index={index}
            count={pages.length}
            page={page.key}
            paused={paused}
            onStep={step}
            onPause={setPaused}
          />,
          document.body,
        )}
    </>
  )
}

/**
 * The local forecast, opening on the title card while the first conditions
 * load, then cycling as the broadcasts did: Current Conditions, Local
 * Forecast, Extended Forecast and Travel Forecast, for the place the viewer
 * chose, the browser's position, or the default. `introMs` is the least time
 * the title card holds.
 */
export function App({
  introMs = INTRO_MS,
  dev = import.meta.env.DEV,
}: {
  introMs?: number
  /** Shows the dev controls; on under `npm run dev`, off in a build. */
  dev?: boolean
}) {
  const storage = browserStorage()
  const place = useLocation(
    window.location.search,
    storage,
    navigator.geolocation,
  )
  const [settings, changeSettings] = useSettings(storage)
  const music = useMusic()
  const { units } = settings
  const current = useLoad(place.location, loadCurrentConditions)
  const imperialForecast = useLoad(place.location, loadForecast)
  const metricForecast = useLoad<Forecast | null>(
    place.location,
    units === "metric" ? loadMetricForecast : noForecast,
  )
  const forecast = useMemo(
    () => shownForecast(imperialForecast, metricForecast),
    [imperialForecast, metricForecast],
  )
  const travel = useLoad(DEFAULT_LOCATION, loadTravelCities, TRAVEL_REFRESH_MS)
  const radarCities = useLoad(place.location, loadRadarCities)
  const intro = useIntro(current.status === "loading", introMs)
  const columns = columnsFor(useWindowScreen().width)

  const conditions = current.status === "ready" ? current.data : null
  const city = (
    forecast.status === "ready" ? forecast.data.place : conditions?.place
  )?.split(",")[0]

  const pages: Page[] = [
    {
      key: "current",
      bar: "conditions",
      title: "Current",
      subtitle: "Conditions",
      panel: <CurrentConditionsPanel state={current} units={units} />,
    },
  ]

  if (forecast.status === "ready") {
    const { periods, alerts } = forecast.data
    periods.slice(0, LOCAL_PERIODS).forEach((period, i) =>
      forecastPages(period, i ? [] : alerts, columns).forEach((lines, page) =>
        pages.push({
          key: `local-${period.name}-${page}`,
          title: "Local Forecast",
          panel: <LocalForecastPanel lines={lines} />,
        }),
      ),
    )
    pages.push({
      key: "extended",
      title: city ?? "Extended",
      subtitle: city ? "Extended Forecast" : "Forecast",
      bleed: true,
      lead: Boolean(city),
      panel: (
        <ExtendedForecastPanel days={extendedDays(periods)} units={units} />
      ),
    })
  } else {
    pages.push({
      key: "local",
      title: "Local Forecast",
      panel: (
        <Status
          state={forecast}
          loading="Getting the forecast…"
          unavailable="Forecast unavailable"
        />
      ),
    })
  }

  pages.push({
    key: "radar",
    title: "Local",
    subtitle: "Radar",
    bleed: true,
    tone: "radar",
    panel: (
      <LocalRadarPanel
        center={place.location}
        place={city ?? "your area"}
        cities={radarCities}
        units={units}
      />
    ),
  })

  if (travel.status === "ready")
    chunks(travel.data, CITIES_PER_PAGE).forEach((cities, i) =>
      pages.push({
        key: `travel-${i}`,
        title: "Travel Forecast",
        subtitle: `For ${weekday(conditions?.timeZone)}`,
        bleed: true,
        panel: <TravelForecastPanel cities={cities} units={units} />,
      }),
    )

  return (
    <>
      <Stage crt={settings.crt === "on"}>
        {intro ? (
          <TitleCard logo={<Logo />} status="Getting the weather…" />
        ) : (
          <ScreenGuard
            fallback={
              <TitleCard
                logo={<Logo />}
                status="Weather unavailable"
                showStatus
              />
            }
            resetKeys={[place.location, current, forecast, travel, radarCities]}
          >
            <Rotation
              pages={pages}
              conditions={conditions}
              settings={settings}
              dev={dev}
            />
          </ScreenGuard>
        )}
      </Stage>
      <Footer />
      <aside aria-label="Settings">
        <SettingsPanel
          settings={settings}
          onChange={changeSettings}
          onChoose={place.choose}
          onAskBrowser={place.askBrowser}
          beside={
            <>
              <MusicButton playing={music.playing} onToggle={music.toggle} />
              <FullscreenButton />
            </>
          }
        />
      </aside>
    </>
  )
}
