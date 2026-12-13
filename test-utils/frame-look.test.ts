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

test("the bottom bar has no line along its top (#62)", () => {
  expect(rule(".ticker")).not.toMatch(/\bborder/)
})
