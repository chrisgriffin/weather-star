import { render } from "@testing-library/react"
import { expect, test } from "vitest"

import { BLOOM_PX, CrtSignal, HALO_PX, LIGHT } from "./crt-signal"

const filter = () => {
  const { container } = render(<CrtSignal id="signal" />)
  return container.querySelector("filter#signal")!
}

test("is drawn nowhere and hidden from assistive technology (#118)", () => {
  const { container } = render(<CrtSignal id="signal" />)
  const svg = container.querySelector("svg")!
  expect(svg).toHaveAttribute("aria-hidden", "true")
  expect(svg).toHaveAttribute("width", "0")
  expect(svg).toHaveAttribute("height", "0")
})

test("softens each line, then adds a tight bloom and a wide halo in linear light (#118)", () => {
  const f = filter()
  // Linear light is what keeps the dark ground dark under the glow.
  expect(f).toHaveAttribute("color-interpolation-filters", "linearRGB")
  const [beam, bloom, halo] = [...f.querySelectorAll("feGaussianBlur")]
  // Along the line only, and under half a pixel, so small text stays sharp.
  const [x, y] = beam!.getAttribute("stdDeviation")!.split(" ").map(Number)
  expect(x).toBeLessThan(0.5)
  expect(y).toBe(0)
  expect(bloom).toHaveAttribute("stdDeviation", String(BLOOM_PX))
  expect(halo).toHaveAttribute("stdDeviation", String(HALO_PX))
  expect(HALO_PX).toBeGreaterThan(BLOOM_PX * 3)
  const [addBloom, addHalo] = [...f.querySelectorAll("feComposite")]
  expect(addBloom).toHaveAttribute("in", "beam")
  expect(addBloom).toHaveAttribute("in2", "bloom")
  expect(addBloom).toHaveAttribute("k2", String(LIGHT.beam))
  expect(addBloom).toHaveAttribute("k3", String(LIGHT.bloom))
  expect(addHalo).toHaveAttribute("in", "bloomed")
  expect(addHalo).toHaveAttribute("in2", "halo")
  expect(addHalo).toHaveAttribute("k3", String(LIGHT.halo))
})

test("stays legible: the beam outweighs its glow, and a flat part keeps its brightness (#118)", () => {
  expect(LIGHT.beam).toBeGreaterThan(2 * (LIGHT.bloom + LIGHT.halo))
  // All three add up on a flat part, such as a panel's ground.
  const flat = LIGHT.beam + LIGHT.bloom + LIGHT.halo
  expect(flat).toBeGreaterThanOrEqual(1)
  expect(flat).toBeLessThanOrEqual(1.25)
})

test("is five still steps: splitting the colors apart took eight more and dropped the frame rate from 60 to under 40 (#118)", () => {
  const f = filter()
  expect(f.children).toHaveLength(5)
  expect(f.querySelector("animate, feTurbulence")).toBeNull()
})
