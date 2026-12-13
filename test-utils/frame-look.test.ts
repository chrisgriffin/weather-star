// @vitest-environment node

import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { expect, test } from "vitest"

const css = readFileSync(
  join(
    dirname(fileURLToPath(import.meta.url)),
    "../components/broadcast-frame/broadcast-frame.module.css",
  ),
  "utf8",
)

// jsdom computes no shadows or borders, so the stylesheet itself is checked (#62).
const rule = (selector: string) =>
  css.match(
    new RegExp(`^${selector.replace(/[.[\]]/g, "\\$&")} \\{([^}]*)\\}`, "m"),
  )?.[1] ?? ""

test("the panel glows inward from its edges, with no drop shadow or bevel (#62)", () => {
  const panel = rule(".panel")
  expect(panel).toMatch(
    /box-shadow: inset [^;]*var\(--ws-color-broadcast-panel-glow\);/,
  )
  expect(panel.match(/box-shadow:/g)).toHaveLength(1)
  expect(panel).not.toMatch(/\bborder/)
})

test("a bled panel drops its margin, padding, glow and background (#62)", () => {
  const bleed = rule(".panel[data-bleed]")
  expect(bleed).toMatch(/margin-inline: 0;/)
  expect(bleed).toMatch(/padding: 0;/)
  expect(bleed).toMatch(/box-shadow: none;/)
  expect(bleed).toMatch(/background: none;/)
})

// Prettier wraps long values, so whitespace runs read as one space.
const flat = (selector: string) => rule(selector).replace(/\s+/g, " ")

test("the bottom bar's top edge is a black line over a white one (#64)", () => {
  const ticker = flat(".ticker")
  expect(ticker).toMatch(
    /border-block-start: var\(--ws-border-strong\) solid var\(--ws-color-broadcast-ticker-edge\);/,
  )
  expect(ticker).toMatch(
    /box-shadow: inset 0 var\(--ws-border-strong\) 0 var\(--ws-color-broadcast-ticker-highlight\);/,
  )
})

test("the band starts below a blank strip of sky (#64)", () => {
  const header = flat(".header")
  expect(header).toMatch(/padding-block-start: var\(--ws-stack-lg\);/)
  expect(header).toMatch(
    /\) 0 var\(--ws-stack-lg\) \/ 100% calc\(100% - var\(--ws-stack-lg\)\) no-repeat;/,
  )
})
