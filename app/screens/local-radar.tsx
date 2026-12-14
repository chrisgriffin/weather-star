import { useEffect, useRef, useState } from "react"

import { ConditionIcon } from "../../components/condition-icon"
import { type Basemap, loadBasemap } from "../radar/basemap"
import type { RadarCity } from "../radar/cities"
import {
  MAP,
  projector,
  RADAR_FRAMES,
  radarTileUrl,
  type Tile,
  tilesFor,
} from "../radar/map"
import { type RadarColors, smoothRadar } from "../radar/smooth"
import type { Units } from "../settings"
import { temperature } from "../weather/display"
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

/** A tile's image, loaded so a canvas may read its pixels back. */
function loadTile(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = "anonymous"
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = url
  })
}

const LEVELS = ["light", "moderate", "heavy"] as const

/** The radar tokens' colors as red, green and blue, whatever format CSS gives them in. */
function radarColors(element: Element): RadarColors | null {
  const swatch = document.createElement("canvas")
  swatch.width = swatch.height = 1
  const context = swatch.getContext("2d", { willReadFrequently: true })
  if (!context) return null
  const style = getComputedStyle(element)
  const [light, moderate, heavy] = LEVELS.map(level => {
    context.clearRect(0, 0, 1, 1)
    context.fillStyle = style.getPropertyValue(
      `--ws-color-broadcast-radar-${level}`,
    )
    context.fillRect(0, 0, 1, 1)
    return [...context.getImageData(0, 0, 1, 1).data.subarray(0, 3)]
  })
  return [light, moderate, heavy]
}

/** Draws the tiles at their places, then paints the smoothed radar on `canvas`. */
function paintRadar(
  canvas: HTMLCanvasElement,
  tiles: { tile: Tile; image: HTMLImageElement }[],
) {
  const scratch = document.createElement("canvas")
  scratch.width = MAP.width
  scratch.height = MAP.height
  const raw = scratch.getContext("2d", { willReadFrequently: true })
  const target = canvas.getContext("2d")
  const colors = radarColors(canvas)
  if (!raw || !target || !colors) return
  for (const { tile, image } of tiles) raw.drawImage(image, tile.left, tile.top)
  const { data } = raw.getImageData(0, 0, MAP.width, MAP.height)
  target.putImageData(
    new ImageData(
      smoothRadar(data, MAP.width, MAP.height, colors),
      MAP.width,
      MAP.height,
    ),
    0,
    0,
  )
}

/**
 * One frame of the loop: its tiles, classed light, moderate or heavy and
 * smoothed into solid areas, as the broadcasts drew radar. A tile that fails
 * leaves its square clear.
 */
function RadarFrame({
  frame,
  center: { latitude, longitude },
  active,
}: {
  frame: string
  center: Location
  active: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let cancelled = false
    const tiles = tilesFor({ latitude, longitude })
    Promise.all(
      tiles.map(tile =>
        loadTile(radarTileUrl(frame, tile)).then(
          image => ({ tile, image }),
          () => null,
        ),
      ),
    ).then(loaded => {
      if (!cancelled && canvas.current)
        paintRadar(
          canvas.current,
          loaded.filter(tile => tile !== null),
        )
    })
    return () => {
      cancelled = true
    }
  }, [frame, latitude, longitude])
  return (
    <canvas
      ref={canvas}
      className={styles.frame}
      width={MAP.width}
      height={MAP.height}
      data-active={active ? "" : undefined}
      aria-hidden="true"
    />
  )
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
  units = "imperial",
}: {
  center: Location
  place: string
  cities: LoadState<RadarCity[]>
  units?: Units
}) {
  const map = useBasemap(center)
  const frame = useLoopFrame()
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
        <RadarFrame
          key={name || "now"}
          frame={name}
          center={center}
          active={i === frame}
        />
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
                  {`${temperature(city.temperature, units)}°`}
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
    </figure>
  )
}

/**
 * The radar's legend, for the frame's header where the clock would be, as the
 * broadcasts set it.
 */
export function RadarLegend() {
  return (
    <p className={styles.legend}>
      <span className={styles.heading}>Precip</span>
      <span className={styles.key}>
        Light
        <span className={styles.scale} aria-hidden="true" />
        Heavy
      </span>
    </p>
  )
}
