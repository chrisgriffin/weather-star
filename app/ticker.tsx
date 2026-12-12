import { useEffect, useState, useSyncExternalStore } from "react"

import { CONDITION_LABELS } from "../components/condition-icon"
import { ADS } from "./ads"
import styles from "./ticker.module.css"
import type { CurrentConditions } from "./weather/nws"

/** How long each condition line holds. */
export const LINE_MS = 4000
/** How long each page of a still ad holds. */
export const STILL_PAGE_MS = 4000
/** The crawl's speed, in pixels a second at the frame's size. */
const CRAWL_PX_PER_S = 100
/** About the width of one character of the bar's font, and of the bar. */
const CHAR_PX = 12
const BAR_PX = 640
/**
 * The most characters a still page holds: the bar's inner width, less its
 * padding, at `CHAR_PX`, with room left for capitals, which run wider.
 */
export const STILL_CHARS = 40

/** How long `text` takes to crawl in from the right and out at the left. */
export const crawlMs = (text: string) =>
  Math.round(((text.length * CHAR_PX + BAR_PX) / CRAWL_PX_PER_S) * 1000)

/**
 * `text` cut into pages that each fit the bar, for an ad that cannot crawl.
 * Breaks fall at a space or after a run of dots, so a word, a price or a
 * phone number stays whole; a single word longer than a page is cut.
 */
export function stillPages(text: string, size = STILL_CHARS): string[] {
  const words = text.match(/[^\s.]*(?:\.(?=[^\s.])[^\s.]*)*\.*\s*/g) ?? []
  const pages: string[] = []
  let page = ""
  for (const word of words) {
    if (!word) continue
    if (page && (page + word).trimEnd().length > size) {
      pages.push(page.trimEnd())
      page = ""
    }
    page += word
    while (page.trimEnd().length > size) {
      pages.push(page.slice(0, size))
      page = page.slice(size)
    }
  }
  if (page.trim()) pages.push(page.trimEnd())
  return pages.length ? pages : [text]
}

const TREND_LETTERS = { rising: " R", falling: " F", steady: " S" }

/**
 * The current conditions as the bar shows them, one line at a time, in the
 * broadcasts' words. A line with no reading is left out.
 */
export function conditionLines(c: CurrentConditions): string[] {
  const lines = [`Conditions at ${c.place}`]
  const sky =
    c.description ??
    (c.sky ? CONDITION_LABELS[c.sky.condition][c.sky.night ? 1 : 0] : null)
  if (sky) lines.push(sky)
  if (c.temperature !== null)
    lines.push(
      `Temp: ${c.temperature}°F` +
        (c.feelsLike ? `   ${c.feelsLike.label}: ${c.feelsLike.value}°F` : ""),
    )
  const air = [
    c.humidity !== null && `Humidity: ${c.humidity}%`,
    c.dewpoint !== null && `Dewpoint: ${c.dewpoint}°F`,
  ].filter(Boolean)
  if (air.length) lines.push(air.join("   "))
  if (c.pressure !== null)
    lines.push(
      `Barometric Pressure: ${c.pressure.toFixed(2)}${c.pressureTrend ? TREND_LETTERS[c.pressureTrend] : ""}`,
    )
  if (c.windSpeed !== null)
    lines.push(
      c.windSpeed === 0
        ? "Wind: Calm"
        : `Wind: ${[c.windDirection, `${c.windSpeed} MPH`].filter(Boolean).join(" ")}` +
            (c.windGust !== null ? `   Gusts to ${c.windGust}` : ""),
    )
  const sight = [
    c.visibility !== null && `Visib: ${c.visibility} mi.`,
    c.ceiling !== null &&
      `Ceiling: ${c.ceiling === "unlimited" ? "Unlimited" : `${c.ceiling.toLocaleString("en-US")} ft.`}`,
  ].filter(Boolean)
  if (sight.length) lines.push(sight.join("   "))
  return lines
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

const reducedMotion = () =>
  typeof window.matchMedia === "function"
    ? window.matchMedia(REDUCED_MOTION)
    : null

const prefersStill = () => reducedMotion()?.matches ?? false

/** Calls `onChange` whenever the reduced-motion setting changes. */
const watchStill = (onChange: () => void) => {
  const query = reducedMotion()
  if (typeof query?.addEventListener !== "function") return () => {}
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/**
 * The bar along the bottom, as the broadcasts ran it: each of `lines` in
 * turn, then one ad crawling right to left, then the lines again and the
 * next ad. With reduced motion asked for, the ad holds still instead, a
 * bar's width at a time, and the bar follows the setting as it changes.
 */
export function Ticker({
  lines,
  ads = ADS,
}: {
  lines: readonly string[]
  ads?: readonly string[]
}) {
  const [{ pos, ad, page }, setStep] = useState({ pos: 0, ad: 0, page: 0 })
  const showingAd = pos >= lines.length
  const still = useSyncExternalStore(watchStill, prefersStill)
  const adText = ads[ad % ads.length]
  const pages = still && showingAd ? stillPages(adText) : []
  const onPage = Math.min(page, pages.length - 1)
  const text = !showingAd ? lines[pos] : still ? pages[onPage] : adText
  const lastPage = !still || onPage >= pages.length - 1
  const holdMs = !showingAd ? LINE_MS : still ? STILL_PAGE_MS : crawlMs(adText)

  useEffect(() => {
    const timer = setTimeout(
      () =>
        setStep(step =>
          step.pos < lines.length
            ? { ...step, pos: step.pos + 1 }
            : lastPage
              ? { pos: 0, ad: (step.ad + 1) % ads.length, page: 0 }
              : { ...step, page: onPage + 1 },
        ),
      holdMs,
    )
    return () => clearTimeout(timer)
  }, [pos, ad, onPage, lastPage, holdMs, lines.length, ads.length])

  if (!showingAd || still) return <span className={styles.line}>{text}</span>
  return (
    <span className={styles.window}>
      <span
        key={ad}
        className={styles.crawl}
        style={{ animationDuration: `${holdMs}ms` }}
      >
        {text}
      </span>
    </span>
  )
}
