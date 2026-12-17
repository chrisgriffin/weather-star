import { readFileSync } from "node:fs"

import { act, render } from "@testing-library/react"
import { useRef } from "react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import {
  HESITATION,
  msOf,
  ROLL_FROM,
  ROLL_TO,
  STRETCH,
  TIMING,
  useHumBar,
  WAVER,
} from "./hum-bar"

// The timing tokens as the built stylesheet ships them.
const css = readFileSync("tokens/css/tokens.css", "utf8")
const token = (name: string) =>
  new RegExp(`${name}: ([^;]+);`).exec(css)?.[1] ?? ""
const TOKENS = Object.fromEntries(
  [...Object.values(TIMING).flat(), "--ws-easing-roll-pace"].map(name => [
    name,
    token(name),
  ]),
)
const ms = (name: string) => msOf(TOKENS[name]!)!
const [stretchShort, stretchLong] = TIMING.stretch.map(ms) as [number, number]
const [hesitateShort, hesitateLong] = TIMING.hesitate.map(ms) as [
  number,
  number,
]
const [waverShort, waverLong] = TIMING.waver.map(ms) as [number, number]
const gapLong = ms(TIMING.gap[0])

interface Played {
  element: Element
  keyframes: Keyframe[]
  options: KeyframeAnimationOptions
  animation: { onfinish: (() => void) | null; cancel: () => void }
}

let played: Played[]
beforeEach(() => {
  played = []
  vi.useFakeTimers()
  // jsdom implements no Web Animations; record each one instead.
  HTMLElement.prototype.animate = function (
    this: Element,
    keyframes: Keyframe[],
    options: KeyframeAnimationOptions,
  ) {
    const animation = { onfinish: null, cancel: vi.fn() }
    played.push({ element: this, keyframes, options, animation })
    return animation as unknown as Animation
  } as typeof HTMLElement.prototype.animate
})
afterEach(() => {
  vi.useRealTimers()
  delete (HTMLElement.prototype as Partial<HTMLElement>).animate
})

// A seeded generator, so a run is the same every time the test runs.
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

function Bar({
  still = false,
  random,
  tokens = TOKENS,
}: {
  still?: boolean
  random: () => number
  tokens?: Record<string, string>
}) {
  const bar = useRef<HTMLDivElement>(null)
  const waver = useRef<HTMLDivElement>(null)
  useHumBar(bar, waver, still, random)
  return (
    <div ref={bar} data-testid="bar" style={tokens}>
      <div ref={waver} data-testid="waver" />
    </div>
  )
}

const percent = (frame: Keyframe) =>
  Number(/translateY\((-?[\d.]+)%\)/.exec(String(frame.transform))![1])

/** Finishes whatever is playing, then waits out any gap, `steps` times. */
const run = (steps: number) => {
  for (let k = 0; k < steps; k++)
    act(() => {
      for (const { animation } of [...played]) {
        const finish = animation.onfinish
        animation.onfinish = null
        finish?.()
      }
      vi.advanceTimersByTime(gapLong)
    })
}

const rolls = (bar: Element) =>
  played
    .filter(p => p.element === bar)
    .map(({ keyframes, options }) => ({
      from: percent(keyframes[0]!),
      to: percent(keyframes[1]!),
      ms: Number(options.duration),
      easing: options.easing,
    }))

test("rolls the bar down from above the picture to below it in stretches, each picking up where the last stopped, eased on the roll-pace token (#118)", () => {
  const { getByTestId } = render(<Bar random={seeded(7)} />)
  run(400)
  const all = rolls(getByTestId("bar"))
  expect(all[0]!.from).toBe(ROLL_FROM)
  for (const roll of all) {
    expect(roll.easing).toBe("cubic-bezier(0.45, 0, 0.55, 1)")
    expect(roll.to).toBeGreaterThanOrEqual(roll.from)
    expect(roll.to).toBeLessThanOrEqual(ROLL_TO)
  }
  for (let k = 1; k < all.length; k++) {
    const last = all[k - 1]!
    // On from where it stopped, or, once off the bottom, in again at the top.
    expect(all[k]!.from).toBe(last.to >= ROLL_TO ? ROLL_FROM : last.to)
  }
})

test("goes a random way at a random pace, now and then all but stopping (#118)", () => {
  const { getByTestId } = render(<Bar random={seeded(11)} />)
  run(400)
  const all = rolls(getByTestId("bar")).filter(r => r.to < ROLL_TO)
  const hesitations = all.filter(r => r.to - r.from <= HESITATION.maxPercent)
  const stretches = all.filter(r => r.to - r.from >= STRETCH.minPercent)
  // Every move is one or the other, within its bounds.
  expect(hesitations.length + stretches.length).toBe(all.length)
  for (const r of stretches) {
    expect(r.to - r.from).toBeLessThanOrEqual(STRETCH.maxPercent)
    expect(r.ms).toBeGreaterThanOrEqual(stretchShort)
    expect(r.ms).toBeLessThanOrEqual(stretchLong)
  }
  for (const r of hesitations) {
    expect(r.ms).toBeGreaterThanOrEqual(hesitateShort)
    expect(r.ms).toBeLessThanOrEqual(hesitateLong)
  }
  const share = hesitations.length / all.length
  expect(share).toBeGreaterThan(HESITATION.chance / 2)
  expect(share).toBeLessThan(HESITATION.chance * 2)
  // The speeds spread widely.
  const speeds = stretches.map(r => (r.to - r.from) / r.ms)
  expect(Math.max(...speeds) / Math.min(...speeds)).toBeGreaterThan(4)
})

test("never passes the same way twice (#118)", () => {
  const { getByTestId } = render(<Bar random={seeded(3)} />)
  run(400)
  // Split the run into passes, top to bottom, and compare them.
  const passes: string[] = []
  let pass: string[] = []
  for (const r of rolls(getByTestId("bar"))) {
    pass.push(`${r.to.toFixed(2)}@${r.ms.toFixed(0)}`)
    if (r.to >= ROLL_TO) {
      passes.push(pass.join(" "))
      pass = []
    }
  }
  expect(passes.length).toBeGreaterThan(10)
  expect(new Set(passes).size).toBe(passes.length)
})

test("waits a random while off the bottom before it comes in again (#118)", () => {
  const random = seeded(5)
  const { getByTestId } = render(<Bar random={random} />)
  const bar = getByTestId("bar")
  // Run until the bar reaches the bottom, then let time pass short of the
  // longest gap: nothing more plays until its own gap is up.
  for (let k = 0; k < 100; k++) {
    const last = rolls(bar).at(-1)!
    if (last.to >= ROLL_TO) break
    act(() => {
      const playing = played.filter(p => p.element === bar).at(-1)!.animation
      const finish = playing.onfinish
      playing.onfinish = null
      finish?.()
    })
  }
  const before = rolls(bar).length
  act(() => {
    played
      .filter(p => p.element === bar)
      .at(-1)!
      .animation.onfinish?.()
  })
  expect(rolls(bar)).toHaveLength(before)
  act(() => vi.advanceTimersByTime(gapLong))
  expect(rolls(bar)).toHaveLength(before + 1)
  expect(rolls(bar).at(-1)!.from).toBe(ROLL_FROM)
})

test("wavers the bar's brightness at random, never out and never past full (#118)", () => {
  const { getByTestId } = render(<Bar random={seeded(9)} />)
  run(200)
  const wavers = played.filter(p => p.element === getByTestId("waver"))
  expect(wavers.length).toBeGreaterThan(100)
  expect(Number(wavers[0]!.keyframes[0]!.opacity)).toBe(WAVER.max)
  const levels = wavers.map(w => Number(w.keyframes[1]!.opacity))
  for (const level of levels) {
    expect(level).toBeGreaterThanOrEqual(WAVER.min)
    expect(level).toBeLessThanOrEqual(WAVER.max)
  }
  for (let k = 1; k < wavers.length; k++)
    expect(Number(wavers[k]!.keyframes[0]!.opacity)).toBe(levels[k - 1])
  for (const { options } of wavers) {
    expect(Number(options.duration)).toBeGreaterThanOrEqual(waverShort)
    expect(Number(options.duration)).toBeLessThanOrEqual(waverLong)
  }
  expect(new Set(levels).size).toBe(levels.length)
})

test("plays nothing under reduced motion, and stops when it goes (#118)", () => {
  render(<Bar still random={seeded(1)} />)
  expect(played).toHaveLength(0)

  const { unmount } = render(<Bar random={seeded(1)} />)
  run(3)
  const live = played.slice(-2).map(p => p.animation)
  const count = played.length
  unmount()
  for (const animation of live) expect(animation.cancel).toHaveBeenCalled()
  act(() => {
    for (const animation of live) animation.onfinish?.()
    vi.advanceTimersByTime(gapLong)
  })
  expect(played).toHaveLength(count)
})

test("runs every duration on a semantic token, a hesitation shorter than a stretch can be and no wait past the gap's (#118)", () => {
  for (const name of Object.values(TIMING).flat())
    expect(msOf(TOKENS[name]!), name).toBeGreaterThan(0)
  expect(hesitateShort).toBeLessThan(hesitateLong)
  expect(stretchShort).toBeLessThan(stretchLong)
  expect(waverShort).toBeLessThan(waverLong)
  const source = readFileSync("app/hum-bar.ts", "utf8")
  expect(source).not.toMatch(/\d+\s*(ms|s)\b|Ms:/)
  expect(msOf("700ms")).toBe(700)
  expect(msOf(" 0.7s ")).toBe(700)
  expect(msOf("")).toBeUndefined()
  expect(msOf("fast")).toBeUndefined()
})

test("reads the timing tokens live, in seconds as well as milliseconds (#118)", () => {
  const tokens = {
    ...TOKENS,
    "--ws-duration-roll-stretch-short": "5s",
    "--ws-duration-roll-stretch-long": "5s",
    "--ws-duration-roll-hesitate-short": "5s",
    "--ws-duration-roll-hesitate-long": "5s",
  }
  const { getByTestId } = render(<Bar random={seeded(2)} tokens={tokens} />)
  run(20)
  for (const r of rolls(getByTestId("bar"))) expect(r.ms).toBe(5000)
})

test("plays nothing where a timing token is not loaded (#118)", () => {
  for (const name of Object.values(TIMING).flat()) {
    played = []
    const { unmount } = render(
      <Bar random={seeded(1)} tokens={{ ...TOKENS, [name]: "" }} />,
    )
    expect(played, name).toHaveLength(0)
    unmount()
  }
})

test("does nothing where the browser cannot animate (#118)", () => {
  delete (HTMLElement.prototype as Partial<HTMLElement>).animate
  expect(() => render(<Bar random={seeded(1)} />)).not.toThrow()
})
