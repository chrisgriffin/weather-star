import { useEffect, useState, useSyncExternalStore } from "react"

import { CONDITION_LABELS } from "../components/condition-icon"
import { ADS } from "./ads"
import styles from "./ticker.module.css"
import type { CurrentConditions } from "./weather/nws"

/** How long each condition line holds once typed. */
export const LINE_MS = 3000
/** How long each letter of a condition line takes to type. */
export const TYPE_MS = 30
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

/** The gap between one ad and the next on the marquee. */
const AD_GAP = "      "

/**
 * The ads as the broadcasts ran them: right to left, one after another,
 * looping without a break. With reduced motion asked for, each ad pages
 * still through the bar instead.
 */
function Marquee({ ads, still }: { ads: readonly string[]; still: boolean }) {
  const [{ ad, page }, setStep] = useState({ ad: 0, page: 0 })
  const pages = still ? stillPages(ads[ad % ads.length]) : []
  const onPage = Math.min(page, pages.length - 1)
  const last = onPage >= pages.length - 1

  useEffect(() => {
    if (!still) return
    const timer = setTimeout(
      () =>
        setStep(step =>
          last
            ? { ad: (step.ad + 1) % ads.length, page: 0 }
            : { ...step, page: onPage + 1 },
        ),
      STILL_PAGE_MS,
    )
    return () => clearTimeout(timer)
  }, [still, ad, onPage, last, ads.length])

  if (still) return <span className={styles.line}>{pages[onPage]}</span>
  const text = ads.join(AD_GAP)
  return (
    <span className={styles.window}>
      <span
        className={styles.crawl}
        style={{ animationDuration: `${crawlMs(text)}ms` }}
      >
        {text}
      </span>
    </span>
  )
}

/**
 * Each of `lines` typed out left to right, a letter every `TYPE_MS` with no
 * cursor, held `LINE_MS`, then the next. With reduced motion asked for, a
 * line appears whole. A screen reader gets the whole line, not the letters.
 */
function TypedLines({
  lines,
  still,
}: {
  lines: readonly string[]
  still: boolean
}) {
  const [{ line, chars }, setStep] = useState({ line: 0, chars: 0 })
  const text = lines[line % lines.length]
  const shown = still ? text.length : Math.min(chars, text.length)
  const typing = shown < text.length

  useEffect(() => {
    const timer = setTimeout(
      () =>
        setStep(step =>
          typing
            ? { ...step, chars: step.chars + 1 }
            : { line: (step.line + 1) % lines.length, chars: 0 },
        ),
      typing ? TYPE_MS : LINE_MS,
    )
    return () => clearTimeout(timer)
  }, [line, chars, typing, lines.length])

  return (
    <span className={styles.line}>
      <span aria-hidden="true">{text.slice(0, shown)}</span>
      <span className={styles.hidden}>{text}</span>
    </span>
  )
}

/**
 * The bar along the bottom, as the broadcasts ran it: on Current Conditions
 * (`mode` "conditions") the condition lines, typed out one at a time; on
 * every other screen, and before the conditions load, the ads' marquee.
 * Both follow the reduced-motion setting as it changes.
 */
export function Ticker({
  mode,
  lines,
  ads = ADS,
}: {
  mode: "conditions" | "ads"
  lines: readonly string[]
  ads?: readonly string[]
}) {
  const still = useSyncExternalStore(watchStill, prefersStill)
  return mode === "conditions" && lines.length ? (
    <TypedLines lines={lines} still={still} />
  ) : (
    <Marquee ads={ads} still={still} />
  )
}
