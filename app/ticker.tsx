import { useEffect, useState } from "react"

import { CONDITION_LABELS } from "../components/condition-icon"
import { ADS } from "./ads"
import styles from "./ticker.module.css"
import type { CurrentConditions } from "./weather/nws"

/** How long each condition line holds. */
export const LINE_MS = 4000
/** How long an ad holds when it does not crawl. */
export const STILL_AD_MS = 8000
/** The crawl's speed, in pixels a second at the frame's size. */
const CRAWL_PX_PER_S = 100
/** About the width of one character of the bar's font, and of the bar. */
const CHAR_PX = 12
const BAR_PX = 640

/** How long `text` takes to crawl in from the right and out at the left. */
export const crawlMs = (text: string) =>
  Math.round(((text.length * CHAR_PX + BAR_PX) / CRAWL_PX_PER_S) * 1000)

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

const prefersStill = () =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * The bar along the bottom, as the broadcasts ran it: each of `lines` in
 * turn, then one ad crawling right to left, then the lines again and the
 * next ad. With reduced motion asked for, the ad holds still instead.
 */
export function Ticker({
  lines,
  ads = ADS,
}: {
  lines: readonly string[]
  ads?: readonly string[]
}) {
  const [{ pos, ad }, setStep] = useState({ pos: 0, ad: 0 })
  const showingAd = pos >= lines.length
  const text = showingAd ? ads[ad % ads.length] : lines[pos]
  const still = prefersStill()
  const holdMs = !showingAd ? LINE_MS : still ? STILL_AD_MS : crawlMs(text)

  useEffect(() => {
    const timer = setTimeout(
      () =>
        setStep(step =>
          step.pos >= lines.length
            ? { pos: 0, ad: (step.ad + 1) % ads.length }
            : { ...step, pos: step.pos + 1 },
        ),
      holdMs,
    )
    return () => clearTimeout(timer)
  }, [pos, ad, holdMs, lines.length, ads.length])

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
