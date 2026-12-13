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
    new RegExp(`^${selector.replace(/[.[\]>]/g, "\\$&")} \\{([^}]*)\\}`, "m"),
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

test("the frame is laid out to the broadcasts' measure, the panel flush to the bar (#66)", () => {
  expect(flat(".frame")).toMatch(/grid-template-rows: 88px 1fr 83px;/)
  expect(flat('.frame[data-tone="radar"]')).toMatch(
    /grid-template-rows: 108px 1fr;/,
  )
  expect(rule(".ticker")).not.toMatch(/margin/)
  expect(flat(".panel")).toMatch(/margin-inline: var\(--ws-inset-3xl\);/)
  expect(flat(".logo")).toMatch(/width: 104px; height: 82px;/)
})

test("the radar's header is lavender with a white title, a place's name white too (#66)", () => {
  expect(flat('.frame[data-tone="radar"] .header')).toMatch(
    /var\(--ws-color-broadcast-radar-band-start\) [^;]*var\(--ws-color-broadcast-radar-band-end\)/,
  )
  expect(flat('.frame[data-tone="radar"] .title')).toMatch(
    /color: var\(--ws-color-broadcast-text\);/,
  )
  expect(flat(".title[data-lead] > :first-child")).toMatch(
    /color: var\(--ws-color-broadcast-text\);/,
  )
})

test("the clock's letters are stretched to the broadcasts' width from its right edge, the radar's legend not (#72)", () => {
  const forecast = flat('.frame[data-tone="forecast"] .clock')
  expect(forecast).toMatch(/transform: scaleX\(1\.5\);/)
  expect(forecast).toMatch(/transform-origin: right;/)
  expect(flat(".clock")).not.toMatch(/(^| )transform:/)
})

// A transform moves no layout, so the stretch's added half must be reserved,
// or a long lead title ("Jacksonville Beach") runs under the clock (#73).
test("the stretched clock reserves the width its stretch adds, half its eleven-character line (#72)", () => {
  const forecast = flat('.frame[data-tone="forecast"] .clock')
  const scale = Number(forecast.match(/scaleX\(([\d.]+)\)/)?.[1])
  const longest = "10:32:15 AM".length
  expect(forecast).toMatch(
    new RegExp(`margin-inline-start: ${(scale - 1) * longest}ch;`),
  )
})
