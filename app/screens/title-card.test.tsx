import { act, render, screen } from "@testing-library/react"
import { readFileSync } from "node:fs"

import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { expectNoViolations } from "../../test-utils/axe"
import { INTRO_MS } from "../intro"
import { TitleCard } from "./title-card"

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

// jsdom implements no media playback; record the calls instead.
const media = () => ({
  play: vi
    .spyOn(HTMLMediaElement.prototype, "play")
    .mockResolvedValue(undefined),
  pause: vi
    .spyOn(HTMLMediaElement.prototype, "pause")
    .mockImplementation(() => {}),
})
let playback: ReturnType<typeof media>
beforeEach(() => {
  playback = media()
})

const card = () =>
  render(<TitleCard logo="Your logo here" status="Getting the weather…" />)

test("is headed Local Forecast and carries the logo (#50)", () => {
  card()
  expect(
    screen.getByRole("heading", { level: 1, name: "Local Forecast" }),
  ).toBeInTheDocument()
  expect(screen.getByText("Your logo here")).toBeInTheDocument()
})

test("tells a screen reader what is loading (#50)", () => {
  card()
  expect(screen.getByRole("status")).toHaveTextContent("Getting the weather…")
})

test("keeps the loading status for a screen reader only (#50)", () => {
  card()
  expect(screen.getByRole("status")).toHaveClass("hidden")
})

test("shows the status on the card when asked to (#88)", () => {
  render(
    <TitleCard logo="Your logo here" status="Weather unavailable" showStatus />,
  )
  const status = screen.getByRole("status")
  expect(status).toHaveTextContent("Weather unavailable")
  expect(status).toHaveClass("status")
  expect(status).not.toHaveClass("hidden")
})

test("draws its arcs as decoration (#50)", () => {
  const { container } = card()
  expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
})

test("plays real time-lapse footage behind it, muted and looping, as decoration (#102)", () => {
  const { container } = card()
  const video = container.querySelector("video")!
  expect(video).toHaveAttribute("aria-hidden", "true")
  expect(video.muted).toBe(true)
  expect(video.loop).toBe(true)
  expect(video.autoplay).toBe(true)
  expect(video).toHaveAttribute("playsinline")
  expect(video.getAttribute("poster")).toMatch(/title-card-clouds\.jpg$/)
  expect(
    [...video.querySelectorAll("source")].map(s => [
      s.getAttribute("type"),
      s.getAttribute("src")?.split("/").pop(),
    ]),
  ).toEqual([
    ["video/webm", "title-card-clouds.webm"],
    ["video/mp4", "title-card-clouds.mp4"],
  ])
})

test("under reduced motion, the footage holds on its poster (#102)", () => {
  vi.stubGlobal("matchMedia", (q: string) => ({
    matches: q === "(prefers-reduced-motion: reduce)",
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
  const { container } = card()
  expect(container.querySelector("video")!.autoplay).toBe(false)
})

test("follows reduced motion live: stops the footage when it turns on mid-card, plays it when it turns off (#102)", () => {
  const { play, pause } = playback
  let reduce = false
  const listeners = new Set<() => void>()
  vi.stubGlobal("matchMedia", (q: string) => ({
    get matches() {
      return q === "(prefers-reduced-motion: reduce)" && reduce
    },
    addEventListener: (_: string, f: () => void) => listeners.add(f),
    removeEventListener: (_: string, f: () => void) => listeners.delete(f),
  }))
  const set = (value: boolean) =>
    act(() => {
      reduce = value
      listeners.forEach(f => f())
    })
  const { container } = card()
  const video = container.querySelector("video")!
  play.mockClear()

  set(true)
  expect(pause.mock.contexts).toEqual([video])
  expect(video.currentTime).toBe(0)
  expect(play).not.toHaveBeenCalled()

  set(false)
  expect(play.mock.contexts).toEqual([video])
})

const css = readFileSync("app/screens/title-card.module.css", "utf8").replace(
  /\/\*[\s\S]*?\*\//g,
  "",
)
const rule = (selector: string) =>
  [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)]
    .filter(([, s]) => s.trim().split(/,\s*/).includes(selector))
    .map(([, , body]) => body)
    .join("\n")
// Read from the token source, not the generated, gitignored tokens.css, so
// the test runs without a build:tokens first.
const motion = (tier: string) =>
  JSON.parse(readFileSync(`tokens/json/${tier}/motion.json`, "utf8"))
const semantic = motion("semantics")
const primitive = motion("primitives")
const token = (name: string) => {
  const [group, key] = name.split("-") as [string, string]
  const alias = /^\{duration\.(\d+)\}$/.exec(semantic[group][key].$value)![1]!
  const { value, unit } = primitive.duration[alias].$value
  expect(unit).toBe("ms")
  return value as number
}
// Each delay is a motion token, as every motion value in a stylesheet is.
const delay = (selector: string) =>
  token(
    /animation-delay:\s*var\(--ws-(delay-[a-z]+)\)/.exec(rule(selector))![1]!,
  )

test("comes in as the broadcasts did: the warm arc, then the title, then the logo (#102)", () => {
  expect(rule(".warm")).toMatch(/animation-name:\s*sweep/)
  expect(rule(".warm")).toMatch(
    /animation-duration:\s*var\(--ws-duration-sweep\)/,
  )
  for (const part of [".title", ".logo"]) {
    expect(rule(part)).toMatch(/animation-name:\s*reveal/)
    expect(rule(part)).toMatch(
      /animation-duration:\s*var\(--ws-duration-reveal\)/,
    )
  }
  expect(css).toMatch(
    /@keyframes reveal\s*{\s*from\s*{\s*opacity:\s*0;\s*transform:\s*scale\(0\.85\)/,
  )
  expect(delay(".warm")).toBeLessThan(delay(".title"))
  expect(delay(".title")).toBeLessThan(delay(".logo"))
  // Settled with a second to spare before the card gives way.
  const settled = Math.max(
    delay(".warm") + token("duration-sweep"),
    delay(".logo") + token("duration-reveal"),
  )
  expect(settled + 1000).toBeLessThanOrEqual(INTRO_MS)
})

test("under reduced motion, nothing animates (#102)", () => {
  expect(css).toMatch(
    /@media \(prefers-reduced-motion: reduce\)\s*{\s*\.warm,\s*\.title,\s*\.logo\s*{\s*animation:\s*none;/,
  )
})

test("shades its arcs as the broadcasts did: the warm one rust at its edges, the cool one near-black at the top to violet at the foot (#116)", () => {
  const { container } = card()
  const fill = (id: string) =>
    [...container.querySelectorAll("path")].find(
      p => p.getAttribute("fill") === `url(#${id})`,
    )
  expect(fill("title-card-warm")).toHaveClass("warm")
  expect(fill("title-card-cool")).toBeDefined()
  const stops = (id: string) =>
    [...container.querySelectorAll(`#${id} stop`)].map(s =>
      s.getAttribute("class"),
    )
  expect(stops("title-card-warm")).toEqual([
    "warmStop",
    "warmStop",
    "warmEdgeStop",
  ])
  expect(stops("title-card-cool")).toEqual([
    "coolTopStop",
    "coolMidStop",
    "coolStop",
  ])
  // Top to bottom, not corner to corner.
  const cool = container.querySelector("#title-card-cool")!
  expect([cool.getAttribute("x1"), cool.getAttribute("x2")]).toEqual(["0", "0"])
  for (const [stop, token] of [
    [".warmStop", "scene-arc-warm"],
    [".warmEdgeStop", "scene-arc-warm-edge"],
    [".coolTopStop", "scene-arc-cool-top"],
    [".coolMidStop", "scene-arc-cool-mid"],
    [".coolStop", "scene-arc-cool"],
  ] as const)
    expect(rule(stop)).toMatch(
      new RegExp(`stop-color:\\s*var\\(--ws-color-broadcast-${token}\\)`),
    )
})

test("lights the warm arc's middle: its gradient's bright band falls on the arc, not outside it (#116)", () => {
  const { container } = card()
  const arc = container.querySelector('path[fill="url(#title-card-warm)"]')!
  // The arc's path: M x0 y0 Q qx qy x1 y1 L ... — a quadratic edge whose
  // inside lies below it, out to the left and bottom edges of its box.
  const [x0, y0, qx, qy, x1, y1] = arc
    .getAttribute("d")!
    .match(/-?\d+(\.\d+)?/g)!
    .map(Number) as [number, number, number, number, number, number]
  const box = { x: Math.min(x0, x1), y: Math.min(y0, y1) }
  const size = { w: Math.abs(x1 - x0), h: Math.abs(y1 - y0) }
  const curveY = (x: number) => {
    // Solve x(t) = x for t, by bisection: x(t) rises monotonically here.
    let [lo, hi] = [0, 1]
    const at = (t: number, a: number, b: number, c: number) =>
      (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t ** 2 * c
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2
      if (at(mid, x0, qx, x1) < x) lo = mid
      else hi = mid
    }
    return at(lo, y0, qy, y1)
  }
  const inside = (x: number, y: number) =>
    x >= box.x && x <= box.x + size.w && y <= box.y + size.h && y >= curveY(x)
  const gradient = container.querySelector("#title-card-warm")!
  const num = (name: string) => Number(gradient.getAttribute(name))
  const [cx, cy, r] = [num("cx"), num("cy"), num("r")]
  const bright = Number(
    [...gradient.querySelectorAll("stop")][1]!.getAttribute("offset"),
  )
  const centre = { x: box.x + cx * size.w, y: box.y + cy * size.h }
  expect(inside(centre.x, centre.y)).toBe(true)
  // The bright band reaches the arc's inner curve, so the curve is lit...
  const reach = { x: bright * r * size.w, y: bright * r * size.h }
  expect(centre.y - reach.y).toBeLessThanOrEqual(curveY(centre.x))
  // ...and the arc's two tips lie past the gradient's end, in rust.
  for (const [x, y] of [
    [x0, y0],
    [x1, y1],
  ] as const)
    expect(
      Math.hypot((x - centre.x) / (r * size.w), (y - centre.y) / (r * size.h)),
    ).toBeGreaterThanOrEqual(1)
})

test("each arc casts a soft shadow on the footage (#116)", () => {
  const { container } = card()
  const arcs = [...container.querySelectorAll("path")]
  expect(arcs.map(a => a.getAttribute("class"))).toEqual(["warm", "cool"])
  for (const arc of [".warm", ".cool"])
    expect(rule(arc)).toMatch(
      /filter:\s*drop-shadow\(0 0 12px var\(--ws-color-broadcast-scene-arc-shadow\)\)/,
    )
})

test("raises the title: three steps of a gray edge under a soft shadow (#116)", () => {
  const filter = /filter:([^;]*);/
    .exec(rule(".title"))![1]!
    .replace(/\s+/g, " ")
  expect(filter.trim()).toBe(
    [
      ...Array(3).fill(
        "drop-shadow(1px 1px 0 var(--ws-color-broadcast-title-card-edge))",
      ),
      "drop-shadow(3px 4px 3px var(--ws-color-broadcast-shadow))",
    ].join(" "),
  )
})

test("has no accessibility violations (#50)", async () => {
  const { container } = card()
  // axe waits for a video's metadata to judge its sound, and jsdom loads no
  // media, so it would wait forever; report it loaded, as a browser would.
  Object.defineProperty(container.querySelector("video")!, "readyState", {
    value: HTMLMediaElement.HAVE_METADATA,
  })
  await expectNoViolations(container)
})
