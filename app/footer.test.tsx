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
/** A stylesheet's rule for `selector`, comments dropped. */
const ruleOf = (file: string, selector: string) =>
  new RegExp(`\\.${selector}\\s*\\{([^}]*)\\}`).exec(
    uncomment(readFileSync(file, "utf8")),
  )![1]!

test("the credit and the Settings corner sit on one line, centered in the strip the stage keeps under the screen, so neither covers the bar (#127)", () => {
  const footer = ruleOf("app/footer.module.css", "footer")
  const opener = ruleOf("app/settings-panel.module.css", "opener")
  for (const rule of [footer, opener]) {
    expect(rule).toMatch(/position:\s*fixed/)
    expect(rule).toMatch(/align-items:\s*center/)
    expect(rule).toMatch(/block-size:\s*var\(--ws-inset-2xl\)/)
  }
  expect(token("ws-inset-2xl")).toBe(FOOTER_STRIP)
  // On the window's foot, each the same distance in from its side.
  expect(footer).toMatch(/inset:\s*auto auto 0 var\(--ws-inset-md\)/)
  expect(opener).toMatch(/inset:\s*auto var\(--ws-inset-md\) 0 auto/)
  // The screen sits at the window's top, the strip left under it.
  expect(ruleOf("app/stage.module.css", "stage")).toMatch(
    /place-items:\s*start center/,
  )
})

test("the footer is plain white text, with no box around it (#127)", () => {
  const css = readFileSync("app/footer.module.css", "utf8")
  const footer = css.match(/\.footer \{[^}]*\}/)![0]
  expect(footer).toContain("color: var(--ws-color-broadcast-text)")
  expect(footer).not.toMatch(/background|border|padding/)
  expect(css).toMatch(/\.footer a \{\s*color: inherit;\s*\}/)
})

test("the credit reads as one line, with the space before the name kept (#127)", () => {
  render(<Footer />)
  const line = screen.getByRole("contentinfo").firstElementChild!
  expect(line.tagName).toBe("SPAN")
  expect(line).toHaveTextContent(/^Made by Chris Griffin$/)
})

test("a corner button's focus ring stays whole inside the strip, under the screen and over the window's foot (#127)", () => {
  // The Settings gear and the Play/Pause are both the ghost Button around a
  // 1.25em icon, centered in the strip: its height is the icon at the base
  // size plus the ghost padding and the border on both sides.
  const button = uncomment(
    readFileSync("components/button/button.module.css", "utf8"),
  )
  const base = /\.button\s*\{([^}]*)/.exec(button)![1]!
  const ghost = /\.ghost\s*\{([^}]*)/.exec(button)![1]!
  const focus = /&:focus-visible\s*\{([^}]*)\}/.exec(button)![1]!
  const tokenIn = (rule: string, property: string) =>
    token(new RegExp(`${property}:\\s*var\\(--([\\w-]+)\\)`).exec(rule)![1]!)!
  const height =
    1.25 * tokenIn(base, "font-size") +
    2 * tokenIn(ghost, "padding") +
    2 * tokenIn(base, "border")
  // The ring reaches past the button by its offset plus its width.
  const ring = tokenIn(focus, "outline-offset") + tokenIn(focus, "outline")
  expect((FOOTER_STRIP - height) / 2).toBeGreaterThanOrEqual(ring)
})
