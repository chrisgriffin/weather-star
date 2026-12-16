import { type RefObject, useEffect } from "react"

/** Where the bar starts and ends, in its own height: above the picture to below it. */
export const ROLL_FROM = -100
export const ROLL_TO = 340

/** One stretch of the roll: how far, in the bar's height. */
export const STRETCH = { minPercent: 25, maxPercent: 120 }
/** A hesitation: the bar all but stops. */
export const HESITATION = { chance: 0.2, maxPercent: 8 }
/** The bar's brightness wanders between these, never out and never a flash. */
export const WAVER = { min: 0.5, max: 1 }

/**
 * Every duration the bar runs on, each a semantic token: a stretch, a
 * hesitation and a brightness change each last between their short and long
 * token, and off the bottom the bar waits up to `delay.roll-gap`.
 */
export const TIMING = {
  stretch: [
    "--ws-duration-roll-stretch-short",
    "--ws-duration-roll-stretch-long",
  ],
  hesitate: [
    "--ws-duration-roll-hesitate-short",
    "--ws-duration-roll-hesitate-long",
  ],
  waver: ["--ws-duration-roll-waver-short", "--ws-duration-roll-waver-long"],
  gap: ["--ws-delay-roll-gap"],
} as const

type Timing = { -readonly [K in keyof typeof TIMING]: number[] }

const between = (random: () => number, min: number, max: number) =>
  min + random() * (max - min)

/** The easing a stretch runs on: the `easing.roll-pace` token, read live. */
const paceOf = (element: Element) =>
  getComputedStyle(element).getPropertyValue("--ws-easing-roll-pace").trim() ||
  "ease-in-out"

/** A CSS time, in milliseconds or seconds, as milliseconds; nothing if it is not one. */
export const msOf = (time: string) => {
  const match = /^(\d*\.?\d+)(ms|s)$/.exec(time.trim())
  if (!match) return undefined
  return Number(match[1]) * (match[2] === "s" ? 1000 : 1)
}

/** Every timing token, read live; nothing if any is missing. */
const timingOf = (element: Element): Timing | undefined => {
  const style = getComputedStyle(element)
  const timing: Partial<Timing> = {}
  for (const [key, names] of Object.entries(TIMING)) {
    const values = names.map(name => msOf(style.getPropertyValue(name)))
    if (values.some(value => value === undefined)) return undefined
    timing[key as keyof Timing] = values as number[]
  }
  return timing as Timing
}

/**
 * Rolls the CRT hum bar down the picture as mains hum beating against the
 * refresh did: never the same way twice. Each stretch goes a random way at
 * a random pace, now and then all but stopping, each eased into and out of
 * on `easing.roll-pace`; off the bottom it waits a random while before it
 * comes in at the top again. Its brightness wanders on its own, at random.
 * Does nothing under reduced motion, where the browser cannot animate, or
 * where its timing tokens are not loaded.
 */
export function useHumBar(
  bar: RefObject<HTMLElement | null>,
  waver: RefObject<HTMLElement | null>,
  still: boolean,
  random: () => number = Math.random,
) {
  useEffect(() => {
    const roll = bar.current
    const glow = waver.current
    if (still || !roll || !glow || typeof roll.animate !== "function") return
    const timing = timingOf(roll)
    if (!timing) return
    const [stretchShort, stretchLong] = timing.stretch as [number, number]
    const [hesitateShort, hesitateLong] = timing.hesitate as [number, number]
    const [waverShort, waverLong] = timing.waver as [number, number]
    const [gapLong] = timing.gap as [number]
    const easing = paceOf(roll)
    const running = new Set<Animation>()
    let timer: ReturnType<typeof setTimeout> | undefined
    let stopped = false

    const play = (
      element: HTMLElement,
      keyframes: Keyframe[],
      duration: number,
      next: () => void,
    ) => {
      const animation = element.animate(keyframes, {
        duration,
        easing,
        fill: "forwards",
      })
      running.add(animation)
      animation.onfinish = () => {
        running.delete(animation)
        if (!stopped) next()
      }
    }

    const stretch = (from: number) => {
      if (from >= ROLL_TO) {
        timer = setTimeout(
          () => stretch(ROLL_FROM),
          between(random, 0, gapLong),
        )
        return
      }
      const hesitate = random() < HESITATION.chance
      const to = Math.min(
        ROLL_TO,
        from +
          (hesitate
            ? between(random, 0, HESITATION.maxPercent)
            : between(random, STRETCH.minPercent, STRETCH.maxPercent)),
      )
      const duration = hesitate
        ? between(random, hesitateShort, hesitateLong)
        : between(random, stretchShort, stretchLong)
      play(
        roll,
        [
          { transform: `translateY(${from}%)` },
          { transform: `translateY(${to}%)` },
        ],
        duration,
        () => stretch(to),
      )
    }

    const flicker = (from: number) => {
      const to = between(random, WAVER.min, WAVER.max)
      play(
        glow,
        [{ opacity: from }, { opacity: to }],
        between(random, waverShort, waverLong),
        () => flicker(to),
      )
    }

    stretch(ROLL_FROM)
    flicker(WAVER.max)
    return () => {
      stopped = true
      clearTimeout(timer)
      for (const animation of running) animation.cancel()
    }
  }, [bar, waver, still, random])
}
