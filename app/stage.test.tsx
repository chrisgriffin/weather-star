import { act, render, screen } from "@testing-library/react"
import { readFileSync } from "node:fs"
import { expect, test, vi } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { useScreenSize } from "./screen-size"
import {
  fitScale,
  fitScreen,
  holdScale,
  RESIZE_SETTLE_MS,
  Stage,
} from "./stage"

test("fits 4:3 inside the window's shorter side", () => {
  expect(fitScale(1280, 960)).toBe(2)
  expect(fitScale(1920, 960)).toBe(2)
  expect(fitScale(320, 960)).toBe(0.5)
})

test("stretches the screen to the window's shape at that scale (#112)", () => {
  expect(fitScreen(1920, 1080)).toEqual({
    scale: 2.25,
    width: 853,
    height: 480,
  })
  expect(fitScreen(1280, 960)).toEqual({ scale: 2, width: 640, height: 480 })
  expect(fitScreen(800, 1200)).toEqual({ scale: 1.25, width: 640, height: 960 })
})

const Size = () => {
  const { width, height } = useScreenSize()
  return <p>{`${width} by ${height}`}</p>
}

test("fills the window, tells the screens their size, and follows a resize", () => {
  window.innerWidth = 1920
  window.innerHeight = 1080
  render(
    <Stage>
      <Size />
    </Stage>,
  )
  const fit = screen.getByTestId("stage-fit")
  const inner = screen.getByTestId("stage-screen")
  expect(fit).toHaveStyle({ width: "1919.25px", height: "1080px" })
  expect(inner.style.getPropertyValue("--screen-width")).toBe("853px")
  expect(inner.style.getPropertyValue("--screen-height")).toBe("480px")
  expect(screen.getByText("853 by 480")).toBeInTheDocument()
  vi.useFakeTimers()
  try {
    act(() => {
      window.innerWidth = 640
      window.innerHeight = 480
      window.dispatchEvent(new Event("resize"))
    })
    act(() => vi.advanceTimersByTime(RESIZE_SETTLE_MS))
    expect(fit).toHaveStyle({ width: "640px", height: "480px" })
    expect(screen.getByText("640 by 480")).toBeInTheDocument()
  } finally {
    vi.useRealTimers()
  }
})

test("a drag rescales at once but resizes the screens only once it settles (#112)", () => {
  vi.useFakeTimers()
  try {
    window.innerWidth = 1920
    window.innerHeight = 1080
    const sizes: string[] = []
    const Sizes = () => {
      const { width, height } = useScreenSize()
      sizes.push(`${width} by ${height}`)
      return null
    }
    render(
      <Stage>
        <Sizes />
      </Stage>,
    )
    const inner = screen.getByTestId("stage-screen")
    for (let width = 1900; width >= 1280; width -= 20)
      act(() => {
        window.innerWidth = width
        window.dispatchEvent(new Event("resize"))
        vi.advanceTimersByTime(RESIZE_SETTLE_MS / 4)
      })
    expect(Number(inner.style.scale)).toBeCloseTo(
      holdScale({ width: 853, height: 480 }, 1280, 1080),
    )
    expect(new Set(sizes)).toEqual(new Set(["853 by 480"]))
    act(() => vi.advanceTimersByTime(RESIZE_SETTLE_MS))
    expect(new Set(sizes)).toEqual(new Set(["853 by 480", "640 by 540"]))
  } finally {
    vi.useRealTimers()
  }
})

test("while a resize settles, the fit box stays inside the window (#112)", () => {
  const box = (fit: HTMLElement) => ({
    width: parseFloat(fit.style.width),
    height: parseFloat(fit.style.height),
  })
  const resizes: [number, number, number, number][] = [
    [1000, 1500, 2000, 1500],
    [1920, 1080, 1440, 1080],
    [1920, 1080, 800, 1200],
    [640, 480, 1920, 1080],
    [1280, 960, 1280, 400],
  ]
  for (const [fromWidth, fromHeight, toWidth, toHeight] of resizes) {
    vi.useFakeTimers()
    try {
      window.innerWidth = fromWidth
      window.innerHeight = fromHeight
      const { unmount } = render(<Stage>screen</Stage>)
      const fit = screen.getByTestId("stage-fit")
      act(() => {
        window.innerWidth = toWidth
        window.innerHeight = toHeight
        window.dispatchEvent(new Event("resize"))
      })
      const held = box(fit)
      expect(held.width).toBeLessThanOrEqual(toWidth + 1e-9)
      expect(held.height).toBeLessThanOrEqual(toHeight + 1e-9)
      expect(held.width >= toWidth - 1 || held.height >= toHeight - 1).toBe(
        true,
      )
      act(() => vi.advanceTimersByTime(RESIZE_SETTLE_MS))
      const settled = box(fit)
      expect(settled.width).toBeLessThanOrEqual(toWidth + 1e-9)
      expect(settled.height).toBeLessThanOrEqual(toHeight + 1e-9)
      expect(
        Number(screen.getByTestId("stage-screen").style.scale),
      ).toBeCloseTo(fitScale(toWidth, toHeight))
      unmount()
    } finally {
      vi.useRealTimers()
    }
  }
})

test("outside a stage, the screens are 640 by 480", () => {
  render(<Size />)
  expect(screen.getByText("640 by 480")).toBeInTheDocument()
})

const css = readFileSync("app/stage.module.css", "utf8").replace(
  /\/\*[\s\S]*?\*\//g,
  "",
)
const rule = (selector: string) =>
  [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)]
    .filter(([, s]) => s.trim() === selector)
    .map(([, , body]) => body.replace(/\s+/g, " "))
    .join("\n")

test("lays a CRT's picture over every screen: the signal's filter on the screens, then the phosphor mask and the glass, taking no clicks and hidden from assistive technology (#118)", () => {
  render(
    <Stage>
      <button type="button">Under the glass</button>
    </Stage>,
  )
  const inner = screen.getByTestId("stage-screen")
  const signal = screen.getByTestId("signal")
  const mask = screen.getByTestId("crt-mask")
  const crt = screen.getByTestId("crt")
  // The screens, in the signal, first; then the mask and the glass over
  // them, inside the scaled screen, so they scale with it and cover
  // nothing outside it.
  expect(inner.firstElementChild).toBe(signal)
  expect(signal).toContainElement(
    screen.getByRole("button", { name: "Under the glass" }),
  )
  expect(inner.lastElementChild).toBe(crt)
  expect(crt.previousElementSibling).toBe(mask)
  // The filter the signal names is the one drawn beside it.
  const id = /url\("?#([^")]+)"?\)/.exec(signal.style.filter)![1]!
  expect(inner.querySelector(`filter[id="${id}"]`)).not.toBeNull()
  for (const layer of [mask, crt]) {
    expect(layer).toHaveAttribute("aria-hidden", "true")
    // Nothing in it to read: the hum bar inside the glass is empty boxes.
    expect(layer.textContent).toBe("")
  }
  expect(rule(".signal")).toContain("isolation: isolate")
  for (const layer of [".mask", ".crt"]) {
    expect(rule(layer)).toContain("pointer-events: none")
    expect(rule(layer)).toContain(
      "width: var(--screen-width, 640px); height: var(--screen-height, 480px)",
    )
  }
})

test("multiplies a phosphor mask into the picture: red, green and blue stripes every 3px, a dark row between lines, and darkens the tube's edges (#118)", () => {
  const mask = rule(".mask")
  expect(mask).toContain("mix-blend-mode: multiply")
  expect(mask).toContain(
    "repeating-linear-gradient( to right, var(--ws-color-broadcast-crt-phosphor-red) 0 1px, var(--ws-color-broadcast-crt-phosphor-green) 1px 2px, var(--ws-color-broadcast-crt-phosphor-blue) 2px 3px )",
  )
  expect(mask).toContain(
    "repeating-linear-gradient( to bottom, transparent 0 2px, var(--ws-color-broadcast-crt-mask-gap) 2px 3px )",
  )
  expect(rule(".crt")).toContain(
    "radial-gradient( ellipse at center, transparent 60%, var(--ws-color-broadcast-crt-vignette) )",
  )
})

test("lays faint grain over the picture, jumping four times a cycle, held still under reduced motion (#118)", () => {
  const grain = rule(".crt::before")
  expect(grain).toMatch(
    /feTurbulence type='fractalNoise' baseFrequency='0\.9 0\.08'/,
  )
  for (const part of [
    "mix-blend-mode: overlay",
    "animation-name: grain",
    "animation-duration: var(--ws-duration-grain)",
    "animation-timing-function: var(--ws-easing-grain)",
    "animation-iteration-count: infinite",
  ])
    expect(grain).toContain(part)
  // Four places, each held: every jump sits a hair after the hold before it.
  const frames = /@keyframes grain\s*{([\s\S]*?)\n}/.exec(css)![1]!
  expect(frames.match(/translate\(/g)).toHaveLength(4)
  for (const hold of ["24.9%", "49.9%", "74.9%"]) expect(frames).toContain(hold)
  expect(css).toMatch(
    /@media \(prefers-reduced-motion: reduce\)\s*{[^@]*\.crt::before\s*{\s*animation:\s*none;/,
  )
})

test("rolls a hum bar down the picture as a CRT's did: uneven in pace, wavering, streaked, its motions out of step, and none of it under reduced motion (#118)", () => {
  render(<Stage>screen</Stage>)
  const hum = screen.getByTestId("hum")
  expect(hum.parentElement).toBe(screen.getByTestId("crt"))
  const waver = hum.firstElementChild!
  const streaks = waver.firstElementChild!
  expect(waver).toHaveClass("humWaver")
  expect(streaks).toHaveClass("humStreaks")
  // One motion to each, each a token.
  // The roll eases into and out of each stretch on an S-curve, so its pace
  // changes smoothly; the waver and the drift run even.
  for (const [layer, name, duration, easing] of [
    [".hum", "roll", "roll", "roll-pace"],
    [".humWaver", "roll-flicker", "roll-flicker", "roll"],
    [".humStreaks", "roll-drift", "roll-drift", "roll"],
  ] as const) {
    const body = rule(layer)
    expect(body).toContain(`animation-name: ${name};`)
    expect(body).toContain(`animation-duration: var(--ws-duration-${duration})`)
    expect(body).toContain(
      `animation-timing-function: var(--ws-easing-${easing});`,
    )
    expect(body).toContain("animation-iteration-count: infinite")
  }
  // A bright band with a fainter dark one, streaked by noise along the lines.
  const band = rule(".humStreaks")
  expect(band).toContain("var(--ws-color-broadcast-crt-roll-shadow) 15%")
  expect(band).toContain("var(--ws-color-broadcast-crt-roll) 60%")
  expect(band).toMatch(/mask-image: url\("data:image\/svg\+xml,.*feTurbulence/)
  const frames = (name: string) =>
    new RegExp(`@keyframes ${name}\\s*{([\\s\\S]*?)\\n}`).exec(css)![1]!
  const motionTokens = JSON.parse(
    readFileSync("tokens/json/semantics/motion.json", "utf8"),
  )
  expect(motionTokens.easing["roll-pace"].$value).toBe("{curve.sway}")
  const [x1, y1, x2, y2] = JSON.parse(
    readFileSync("tokens/json/primitives/motion.json", "utf8"),
  ).curve.sway.$value as number[]
  // Slow at both ends of a stretch: an S-curve, symmetric about its middle.
  expect([y1, y2]).toEqual([0, 1])
  expect(x1! + x2!).toBeCloseTo(1)
  expect(x1).toBeGreaterThan(0.25)
  // The pace is uneven: the bar covers different distances in equal times.
  const stops = [
    ...frames("roll").matchAll(
      /(\d+)%\s*{\s*transform: translateY\((-?\d+)%\)/g,
    ),
  ].map(([, at, y]) => [Number(at), Number(y)] as const)
  expect(stops[0]).toEqual([0, -100])
  expect(stops.at(-1)![0]).toBe(100)
  const speeds = stops
    .slice(1)
    .map(([at, y], k) => (y - stops[k]![1]) / (at - stops[k]![0]))
  expect(Math.max(...speeds) / Math.min(...speeds)).toBeGreaterThan(3)
  // It wavers but never goes out, and never flashes past full.
  const opacities = [
    ...frames("roll-flicker").matchAll(/opacity: ([\d.]+)/g),
  ].map(([, o]) => Number(o))
  expect(Math.min(...opacities)).toBeGreaterThanOrEqual(0.5)
  expect(Math.max(...opacities)).toBe(1)
  // The three cycles share no common beat within a minute, so the bar
  // never passes the same way twice in a row.
  const motion = JSON.parse(
    readFileSync("tokens/json/semantics/motion.json", "utf8"),
  ).duration
  const ms = (name: string) =>
    Number(/\{duration\.(\d+)\}/.exec(motion[name].$value)![1])
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
  const [roll, flicker, drift] = ["roll", "roll-flicker", "roll-drift"].map(ms)
  const lcm = (a: number, b: number) => (a * b) / gcd(a, b)
  expect(lcm(lcm(roll!, flicker!), drift!)).toBeGreaterThan(60_000)
  expect(css).toMatch(
    /@media \(prefers-reduced-motion: reduce\)\s*{[^@]*\.hum\s*{\s*display:\s*none;/,
  )
})

test("comes on as a CRT did: a point, a line, then the picture, its glare settling, before the warm arc sweeps in (#120)", () => {
  render(<Stage>screen</Stage>)
  expect(screen.getByTestId("picture")).toHaveClass("picture", "powerOn")
  const power = rule(".powerOn")
  for (const part of [
    "transform-origin: center",
    "animation-name: power-on",
    "animation-duration: var(--ws-duration-power-on)",
    "animation-timing-function: var(--ws-easing-power-on)",
  ])
    expect(power).toContain(part)
  const frames = /@keyframes power-on\s*{([\s\S]*?)\n}/.exec(css)![1]!
  const at = (stop: string) =>
    new RegExp(`${stop}\\s*{([^}]*)}`).exec(frames)![1]!.replace(/\s+/g, " ")
  expect(at("0%")).toContain("transform: scale(0, 0.004)")
  expect(at("35%")).toContain("transform: scale(1, 0.004)")
  expect(at("65%")).toContain("transform: scale(1, 1)")
  expect(at("0%")).toContain("filter: brightness(5)")
  expect(at("100%")).toContain("filter: brightness(1)")
  // The tube behind it is black.
  expect(rule(".fit")).toContain("background: var(--ws-color-broadcast-shadow)")
  // Done before the title card's warm arc sweeps in.
  const motion = JSON.parse(
    readFileSync("tokens/json/semantics/motion.json", "utf8"),
  )
  const ms = (alias: string) => Number(/\{duration\.(\d+)\}/.exec(alias)![1])
  expect(ms(motion.duration["power-on"].$value)).toBeLessThanOrEqual(
    ms(motion.delay.sweep.$value),
  )
  expect(css).toMatch(
    /@media \(prefers-reduced-motion: reduce\)\s*{\s*\.powerOn\s*{\s*animation:\s*none;/,
  )
})

test("leaves the CRT's picture off when asked to, and does not power on (#118, #120)", () => {
  render(<Stage crt={false}>screen</Stage>)
  expect(screen.queryByTestId("crt")).toBeNull()
  expect(screen.queryByTestId("crt-mask")).toBeNull()
  expect(screen.getByTestId("signal").style.filter).toBe("")
  expect(document.querySelector("filter")).toBeNull()
  expect(screen.getByTestId("picture")).not.toHaveClass("powerOn")
  expect(screen.getByText("screen")).toBeInTheDocument()
})

test("has no accessibility violations", async () => {
  const { container } = render(<Stage>screen</Stage>)
  await expectNoViolations(container)
})
