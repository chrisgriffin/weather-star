import { render } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"

import {
  CONVERGENCE_PX,
  CrtSignal,
  JITTER_PX,
  JITTER_SEEDS,
  JITTER_STEP_S,
} from "./crt-signal"

afterEach(() => vi.unstubAllGlobals())

const filter = () => {
  const { container } = render(<CrtSignal id="signal" />)
  return container.querySelector("filter#signal")!
}
const steps = (f: Element) => [...f.children].map(step => step.tagName)

test("is drawn nowhere and hidden from assistive technology (#118)", () => {
  const { container } = render(<CrtSignal id="signal" />)
  const svg = container.querySelector("svg")!
  expect(svg).toHaveAttribute("aria-hidden", "true")
  expect(svg).toHaveAttribute("width", "0")
  expect(svg).toHaveAttribute("height", "0")
})

test("smears each line, fringes red and blue apart, wanders the lines, blooms the brights and lifts the whole (#118)", () => {
  const f = filter()
  expect(steps(f)).toEqual([
    "feGaussianBlur",
    "feColorMatrix",
    "feOffset",
    "feColorMatrix",
    "feColorMatrix",
    "feOffset",
    "feComposite",
    "feComposite",
    "feTurbulence",
    "feColorMatrix",
    "feDisplacementMap",
    "feColorMatrix",
    "feGaussianBlur",
    "feComposite",
    "feComponentTransfer",
  ])
  // The smear runs along the line only.
  expect(f.querySelector("feGaussianBlur")).toHaveAttribute(
    "stdDeviation",
    "0.4 0",
  )
  // Red lands left of green, blue right, by the same small step.
  const [red, blue] = [...f.querySelectorAll("feOffset")]
  expect(red).toHaveAttribute("dx", String(-CONVERGENCE_PX))
  expect(blue).toHaveAttribute("dx", String(CONVERGENCE_PX))
  expect(CONVERGENCE_PX).toBeLessThan(1)
  // The lines move sideways only: noise along the picture's height, its
  // vertical channel held at the middle.
  expect(f.querySelector("feTurbulence")).toHaveAttribute(
    "baseFrequency",
    "0.0001 0.35",
  )
  const shift = f.querySelector("feDisplacementMap")!
  expect(shift).toHaveAttribute("scale", String(JITTER_PX))
  expect(shift).toHaveAttribute("xChannelSelector", "R")
  expect(shift).toHaveAttribute("yChannelSelector", "G")
  expect(
    f.querySelector('feColorMatrix[result="sideways"]')!.getAttribute("values"),
  ).toMatch(/^1 0 0 0 0\s+0 0 0 0 0\.5\s/)
})

test("the lines wander as the noise changes, and hold still under reduced motion (#118)", () => {
  const animate = filter().querySelector("feTurbulence > animate")!
  expect(animate).toHaveAttribute("attributeName", "seed")
  expect(animate).toHaveAttribute("calcMode", "discrete")
  expect(animate).toHaveAttribute("repeatCount", "indefinite")
  // Each seed holds half a second: dur spans the whole list of seeds.
  expect(JITTER_STEP_S).toBe(0.5)
  const seeds = animate.getAttribute("values")!.split(";")
  expect(seeds).toEqual(JITTER_SEEDS.map(String))
  expect(parseFloat(animate.getAttribute("dur")!) / seeds.length).toBe(
    JITTER_STEP_S,
  )
  vi.stubGlobal("matchMedia", (q: string) => ({
    matches: q === "(prefers-reduced-motion: reduce)",
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
  expect(filter().querySelector("animate")).toBeNull()
})
