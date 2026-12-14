import {
  type Dispatch,
  type SetStateAction,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react"

import { CONDITION_LABELS } from "../components/condition-icon"
import { ADS } from "./ads"
import type { Units } from "./settings"
import styles from "./ticker.module.css"
import * as display from "./weather/display"
import type { CurrentConditions } from "./weather/nws"

/** How long each condition line holds once typed. */
export const LINE_MS = 3000
/** How long each letter of a condition line takes to type. */
export const TYPE_MS = 30
/** How long each page of a still ad holds. */
export const STILL_PAGE_MS = 4000
/** The crawl's speed, in pixels a second at the frame's size. */
const CRAWL_PX_PER_S = 100
/**
 * The width of one character of the bar's font, VT323 at the frame's 36px,
 * and of the bar.
 */
export const CHAR_PX = 15
const BAR_PX = 640
/** The bar's text inset at each side: `--ws-inset-3xl` plus `--ws-inset-md`. */
export const BAR_INSET_PX = 56 + 16
/**
 * The most characters a still page holds: the bar's inner width at
 * `CHAR_PX`, one short of what it holds so a page never meets the ellipsis.
 */
export const STILL_CHARS = Math.floor((BAR_PX - 2 * BAR_INSET_PX) / CHAR_PX) - 1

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
export function conditionLines(
  c: CurrentConditions,
  units: Units = "imperial",
): string[] {
  const unit = units === "metric" ? "C" : "F"
  const degrees = (f: number) => `${display.temperature(f, units)}°${unit}`
  const lines = [`Conditions at ${c.place}`]
  const sky =
    c.description ??
    (c.sky ? CONDITION_LABELS[c.sky.condition][c.sky.night ? 1 : 0] : null)
  if (sky) lines.push(sky)
  if (c.temperature !== null)
    lines.push(
      `Temp: ${degrees(c.temperature)}` +
        (c.feelsLike
          ? `   ${c.feelsLike.label}: ${degrees(c.feelsLike.value)}`
          : ""),
    )
  const air = [
    c.humidity !== null && `Humidity: ${c.humidity}%`,
    c.dewpoint !== null && `Dewpoint: ${degrees(c.dewpoint)}`,
  ].filter(Boolean)
  if (air.length) lines.push(air.join("   "))
  if (c.pressure !== null)
    lines.push(
      `Barometric Pressure: ${display.pressure(c.pressure, units)}${c.pressureTrend ? TREND_LETTERS[c.pressureTrend] : ""}`,
    )
  if (c.windSpeed !== null)
    lines.push(
      display.speed(c.windSpeed, units) === 0
        ? "Wind: Calm"
        : `Wind: ${[c.windDirection, `${display.speed(c.windSpeed, units)} ${display.speedUnit(units)}`].filter(Boolean).join(" ")}` +
            (c.windGust !== null
              ? `   Gusts to ${display.speed(c.windGust, units)}`
              : ""),
    )
  const sight = [
    c.visibility !== null && `Visib: ${display.distance(c.visibility, units)}`,
    c.ceiling !== null &&
      `Ceiling: ${c.ceiling === "unlimited" ? "Unlimited" : display.height(c.ceiling, units)}`,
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

type Step<T> = [T, Dispatch<SetStateAction<T>>]

/** Where each half of the bar is, kept while the other half shows. */
type AdStep = { ad: number; page: number }
type LineStep = { line: number; chars: number }

/**
 * How long the crawl has run, across every time it has shown. The crawl is
 * a CSS animation, so a fresh one starts over off the right edge; a crawl
 * mounted again starts this far in instead, and picks up where it left off.
 */
type Crawled = { ms: number }

/**
 * The ads as the broadcasts ran them: right to left, one after another,
 * looping without a break, from wherever they stood when the bar last left
 * them. With reduced motion asked for, each ad pages still through the bar
 * instead.
 */
function Marquee({
  ads,
  still,
  step: [{ ad, page }, setStep],
  crawled,
}: {
  ads: readonly string[]
  still: boolean
  step: Step<AdStep>
  crawled: Crawled
}) {
  const pages = still ? stillPages(ads[ad % ads.length]) : []
  const onPage = Math.min(page, pages.length - 1)
  const last = onPage >= pages.length - 1
  const text = ads.join(AD_GAP)
  const duration = crawlMs(text)
  const [delay] = useState(() => -(crawled.ms % duration))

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
  }, [still, ad, onPage, last, ads.length, setStep])

  useEffect(() => {
    if (still) return
    const started = Date.now()
    return () => {
      crawled.ms += Date.now() - started
    }
  }, [still, crawled])

  if (still) return <span className={styles.line}>{pages[onPage]}</span>
  return (
    <span className={styles.window}>
      <span
        className={styles.crawl}
        style={{
          animationDuration: `${duration}ms`,
          animationDelay: `${delay}ms`,
        }}
      >
        {text}
      </span>
    </span>
  )
}

/**
 * Each of `lines` typed out left to right, a letter every `TYPE_MS` with no
 * cursor, held `LINE_MS`, then the next, from wherever the bar last left
 * them. With reduced motion asked for, a line appears whole. A screen reader
 * gets the whole line, not the letters.
 */
function TypedLines({
  lines,
  still,
  step: [{ line, chars }, setStep],
}: {
  lines: readonly string[]
  still: boolean
  step: Step<LineStep>
}) {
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
  }, [line, chars, typing, lines.length, setStep])

  return (
    <span className={styles.line}>
      <span aria-hidden="true">{text.slice(0, shown)}</span>
      <span className={styles.hidden}>{text}</span>
    </span>
  )
}

/** Where the bar stands: the condition lines, the ads, the crawl. */
export type TickerState = {
  lineStep: Step<LineStep>
  adStep: Step<AdStep>
  crawled: Crawled
}

/**
 * The bar's place, for whoever outlives it: a screen with no bar unmounts
 * the ticker, so the frame's owner holds this and hands it back, and the bar
 * resumes where it stood instead of starting over.
 */
export function useTickerState(): TickerState {
  const lineStep = useState<LineStep>({ line: 0, chars: 0 })
  const adStep = useState<AdStep>({ ad: 0, page: 0 })
  const [crawled] = useState<Crawled>(() => ({ ms: 0 }))
  return { lineStep, adStep, crawled }
}

/**
 * The bar along the bottom, as the broadcasts ran it: on Current Conditions
 * (`mode` "conditions") the condition lines, typed out one at a time; on
 * every other screen, and before the conditions load, the ads' marquee.
 * Each picks up where it stood when the other took over, so over the cycle
 * every condition line and every ad reaches the screen; pass `state` from
 * `useTickerState` to keep that place across a screen with no bar. Both
 * follow the reduced-motion setting as it changes.
 */
export function Ticker({
  mode,
  lines,
  ads = ADS,
  state,
}: {
  mode: "conditions" | "ads"
  lines: readonly string[]
  ads?: readonly string[]
  state?: TickerState
}) {
  const still = useSyncExternalStore(watchStill, prefersStill)
  const own = useTickerState()
  const { lineStep, adStep, crawled } = state ?? own
  return mode === "conditions" && lines.length ? (
    <TypedLines lines={lines} still={still} step={lineStep} />
  ) : (
    <Marquee ads={ads} still={still} step={adStep} crawled={crawled} />
  )
}
