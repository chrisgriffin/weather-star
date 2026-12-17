import { render, screen } from "@testing-library/react"
import { readFileSync } from "node:fs"
import { expect, test } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { Footer } from "./footer"
import { FOOTER_STRIP } from "./stage"

test("the footer credits Chris Griffin and links to his site (#127)", async () => {
  const { container } = render(<Footer />)
  expect(screen.getByRole("contentinfo")).toHaveTextContent(
    "Made by Chris Griffin",
  )
  expect(screen.getByRole("link", { name: "Chris Griffin" })).toHaveAttribute(
    "href",
    "https://chrisgriffin.io",
  )
  await expectNoViolations(container)
})

const uncomment = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "")
const tokens = uncomment(readFileSync("tokens/css/tokens.css", "utf8"))
/** A token's value in px, or as a bare number for a line height; undefined
    for one that is not a length or a number, such as a color. */
const token = (name: string) => {
  const found = new RegExp(`--${name}:\\s*([^;]+);`).exec(tokens)
  if (!found) throw new Error(`no token --${name}`)
  const value = /^([\d.]+)(px)?$/.exec(found[1]!.trim())
  return value ? Number(value[1]) : undefined
}
/** One declaration of the footer's rule, its tokens resolved to numbers. */
const footer = uncomment(readFileSync("app/footer.module.css", "utf8"))
const rule = /\.footer\s*\{([^}]*)\}/.exec(footer)![1]!
const declared = (property: string) =>
  [
    ...(
      new RegExp(`(?:^|;)\\s*${property}:([^;]+);`).exec(rule)?.[1] ?? ""
    ).matchAll(/var\(--([a-z0-9-]+)\)/g),
  ].map(([, name]) => token(name!))

test("the footer sits whole in the strip the stage keeps under the screen, so it never covers the bar (#127)", () => {
  // inset: top right bottom left; the bottom is the third value's token.
  const [bottom, left] = declared("inset")
  const [padBlock] = declared("padding")
  const [border] = declared("border")
  const [fontSize] = declared("font-size")
  const [lineHeight] = declared("line-height")
  for (const value of [bottom, left, padBlock, border, fontSize, lineHeight])
    expect(value).toBeGreaterThan(0)
  expect(rule).toMatch(/position:\s*fixed/)
  expect(rule).toMatch(/inset:\s*auto auto var\(/)
  const top = bottom! + 2 * border! + 2 * padBlock! + fontSize! * lineHeight!
  expect(top).toBeLessThanOrEqual(FOOTER_STRIP)
  // The screen sits at the window's top, the strip left under it.
  const stage = uncomment(readFileSync("app/stage.module.css", "utf8"))
  expect(/\.stage\s*\{([^}]*)\}/.exec(stage)![1]).toMatch(
    /place-items:\s*start center/,
  )
})
