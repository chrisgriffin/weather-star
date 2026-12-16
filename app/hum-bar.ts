import { type RefObject, useEffect } from "react"

/** Where the bar starts and ends, in its own height: above the picture to below it. */
export const ROLL_FROM = -100
export const ROLL_TO = 340

/** One stretch of the roll: how far, in the bar's height, and how long. */
export const STRETCH = {
  minPercent: 25,
  maxPercent: 120,
  minMs: 700,
  maxMs: 2600,
}
/** A hesitation: the bar all but stops. */
export const HESITATION = {
  chance: 0.2,
  maxPercent: 8,
  minMs: 600,
  maxMs: 1600,
}
/** Off the bottom, the bar waits this long before it comes in at the top. */
export const GAP = { minMs: 0, maxMs: 4000 }
/** The bar's brightness wanders between these, never out and never a flash. */
export const WAVER = { min: 0.5, max: 1, minMs: 250, maxMs: 1100 }

const between = (random: () => number, min: number, max: number) =>
  min + random() * (max - min)

/** The easing a stretch runs on: the `easing.roll-pace` token, read live. */
const paceOf = (element: Element) =>
  getComputedStyle(element).getPropertyValue("--ws-easing-roll-pace").trim() ||
  "ease-in-out"

/**
 * Rolls the CRT hum bar down the picture as mains hum beating against the
 * refresh did: never the same way twice. Each stretch goes a random way at
 * a random pace, now and then all but stopping, each eased into and out of
 * on `easing.roll-pace`; off the bottom it waits a random while before it
 * comes in at the top again. Its brightness wanders on its own, at random.
 * Does nothing under reduced motion, or where the browser cannot animate.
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
          between(random, GAP.minMs, GAP.maxMs),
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
        ? between(random, HESITATION.minMs, HESITATION.maxMs)
        : between(random, STRETCH.minMs, STRETCH.maxMs)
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
        between(random, WAVER.minMs, WAVER.maxMs),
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
