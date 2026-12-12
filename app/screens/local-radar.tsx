import { useEffect, useState } from "react"

import { ConditionIcon } from "../../components/condition-icon"
import { type Basemap, loadBasemap } from "../radar/basemap"
import type { RadarCity } from "../radar/cities"
import {
  MAP,
  projector,
  RADAR_FRAMES,
  radarTileUrl,
  tilesFor,
} from "../radar/map"
import type { Location } from "../weather/location"
import type { LoadState } from "../weather/use-load"
import styles from "./local-radar.module.css"

/** How long each radar frame shows. */
export const FRAME_MS = 500
/** Extra frames' worth the loop holds on now before starting over. */
const HOLD_FRAMES = 4

/** The loop's frame: each in turn, holding on the latest, then again. */
function useLoopFrame() {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const timer = setInterval(
      () => setStep(s => (s + 1) % (RADAR_FRAMES.length + HOLD_FRAMES)),
      FRAME_MS,
    )
    return () => clearInterval(timer)
  }, [])
  return Math.min(step, RADAR_FRAMES.length - 1)
}

/** The state lines under the radar, drawn once they load. */
function useBasemap({ latitude, longitude }: Location) {
  const [map, setMap] = useState<Basemap | null>(null)
  useEffect(() => {
    let cancelled = false
    setMap(null)
    loadBasemap({ latitude, longitude }).then(
      loaded => {
        if (!cancelled) setMap(loaded)
      },
      // The radar and the cities stand without the lines.
      () => {},
    )
    return () => {
      cancelled = true
    }
  }, [latitude, longitude])
  return map
}

/**
 * The Local Radar screen's content: the states around `center`, the last
 * fifty minutes of radar looping over them, and the nearby cities with their
 * icons and temperatures.
 */
export function LocalRadarPanel({
  center,
  place,
  cities,
}: {
  center: Location
  place: string
  cities: LoadState<RadarCity[]>
}) {
  const map = useBasemap(center)
  const frame = useLoopFrame()
  const tiles = tilesFor(center)
  const { project } = projector(center)

  return (
    <figure className={styles.map} aria-label={`Radar around ${place}`}>
      <svg
        className={styles.base}
        viewBox={`0 0 ${MAP.width} ${MAP.height}`}
        aria-hidden="true"
      >
        {map && <path className={styles.land} d={map.land} />}
        {map && <path className={styles.borders} d={map.borders} />}
      </svg>
      {RADAR_FRAMES.map((name, i) => (
        <div
          key={name || "now"}
          className={styles.frame}
          data-active={i === frame ? "" : undefined}
          aria-hidden="true"
        >
          {tiles.map(tile => (
            <img
              key={`${tile.x}/${tile.y}`}
              className={styles.tile}
              src={radarTileUrl(name, tile)}
              alt=""
              style={{ left: tile.left, top: tile.top }}
            />
          ))}
        </div>
      ))}
      {cities.status === "ready" && (
        <ul className={styles.cities}>
          {cities.data.map(city => {
            const [x, y] = project(city.location)
            return (
              <li
                key={`${city.location.latitude},${city.location.longitude}`}
                className={styles.city}
                style={{ left: x, top: y }}
              >
                <span className={styles.name}>{city.name}</span>
                <span className={styles.reading}>
                  {`${city.temperature}°`}
                  {city.sky && (
                    <ConditionIcon
                      className={styles.icon}
                      condition={city.sky.condition}
                      night={city.sky.night}
                      aria-hidden="true"
                    />
                  )}
                </span>
              </li>
            )
          })}
        </ul>
      )}
      <figcaption className={styles.legend}>
        Light
        <span className={styles.scale} aria-hidden="true" />
        Heavy
      </figcaption>
    </figure>
  )
}
