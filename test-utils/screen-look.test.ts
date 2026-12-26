// @vitest-environment node

import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { expect, test } from "vitest"

// jsdom lays nothing out, so each screen's stylesheet is checked against the
// broadcasts' measure itself (#66).
const sheet = (name: string) =>
  readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), "../app", name),
    "utf8",
  ).replace(/\s+/g, " ")

const rule = (css: string, selector: string) =>
  css.match(
    new RegExp(
      `(?:^|[}/]) ?${selector.replace(/[.[\]]/g, "\\$&")} \\{([^}]*)\\}`,
    ),
  )?.[1] ?? ""

test("Current Conditions sets its readings in seven rows both columns share, padded off the panel's edges, the wind level with the sixth", () => {
  const css = sheet("screens/current-conditions.module.css")
  // The rows fill the panel inside its padding, more at the top, where the
  // temperature reaches above its row (#159).
  const conditions = rule(css, ".conditions")
  expect(conditions).toMatch(
    /padding-block: var\(--ws-stack-lg\) var\(--ws-stack-md\);/,
  )
  expect(conditions).toMatch(/box-sizing: border-box;/)
  expect(conditions).toMatch(
    /grid-template-rows: repeat\(7, minmax\(0, 1fr\)\);/,
  )
  for (const part of [".now", ".readings", ".list"])
    expect(rule(css, part)).toMatch(/grid-template-rows: subgrid;/)
  expect(rule(css, ".list")).toMatch(/grid-row: 2 \/ -1;/)
  expect(rule(css, ".temperature")).not.toMatch(/align-self/)
  expect(rule(css, ".wind")).toMatch(/grid-row: 6;/)
  // The rows stretch with the window, so the wind and its gusts center on
  // their rows like the readings beside them; an edge alignment drifts.
  expect(rule(css, ".gusts")).toMatch(/grid-row: 7;/)
  for (const part of [".wind", ".gusts"])
    expect(rule(css, part)).not.toMatch(/align-self/)
})

test("the Local Forecast keeps each line whole and a blank line's height", () => {
  const css = sheet("screens/local-forecast.module.css")
  expect(rule(css, ".forecast")).toMatch(/white-space: nowrap;/)
  expect(rule(css, ".forecast p")).toMatch(/min-height: 1lh;/)
})

test("the Extended Forecast's columns have the broadcasts' three-line edge, Lo in its own color", () => {
  const css = sheet("screens/extended-forecast.module.css")
  const day = rule(css, ".day")
  // A light line between a dark outer line and a dark navy inner one, the
  // same on every side: no offset drop shadow.
  expect(day).toMatch(
    /border: var\(--ws-border-width-thick\) solid var\(--ws-color-broadcast-day-edge\);/,
  )
  expect(day).toMatch(
    /box-shadow: inset 0 0 0 var\(--ws-border-width-medium\) var\(--ws-color-broadcast-day-edge-inner\), 0 0 0 var\(--ws-border-width-medium\) var\(--ws-color-broadcast-day-edge-outer\);/,
  )
  expect(rule(css, ".low dt")).toMatch(
    /color: var\(--ws-color-broadcast-day-low\);/,
  )
})

test("the Extended Forecast pins each part to its row, so a day with no icon keeps its words level (#66)", () => {
  const css = sheet("screens/extended-forecast.module.css")
  expect(rule(css, ".day")).toMatch(
    /grid-template-rows: 44px 88px 76px 28px 1fr;/,
  )
  expect(rule(css, ".name")).toMatch(/grid-row: 1;/)
  expect(rule(css, ".icon")).toMatch(/grid-row: 2;/)
  expect(rule(css, ".words")).toMatch(/grid-row: 3;/)
})

test("Current Conditions keeps the sky to one line of its 42px row", () => {
  const css = sheet("screens/current-conditions.module.css")
  const sky = rule(css, ".sky")
  expect(sky).toMatch(/white-space: nowrap;/)
  expect(sky).toMatch(/text-overflow: ellipsis;/)
  expect(rule(css, '.sky[data-size="small"]')).toMatch(
    /font-size: var\(--ws-font-size-2xl\);/,
  )
})

test("the Travel Forecast fades smoothly from dark blue at both ends to lighter blue in the middle, its rows 72px apart", () => {
  const css = sheet("screens/travel-forecast.module.css")
  const fade = rule(css, ".travel")
  expect(fade).toMatch(
    /background: linear-gradient\( var\(--ws-color-broadcast-travel-edge\), var\(--ws-color-broadcast-travel-middle\), var\(--ws-color-broadcast-travel-edge\) \);/,
  )
  expect(fade.slice(fade.indexOf("background:"))).not.toMatch(/\d%/)
  expect(css).toMatch(/\.table th, \.table td \{ height: 72px;/)
})

test("the ads' marquee runs the bar's whole width", () => {
  expect(rule(sheet("ticker.module.css"), ".window")).toMatch(
    /margin-inline: calc\(-1 \* \(var\(--ws-inset-3xl\) \+ var\(--ws-inset-md\)\)\);/,
  )
})

test("the radar's map fills the frame's row, whatever the screen's shape", () => {
  expect(rule(sheet("screens/local-radar.module.css"), ".map")).toMatch(
    /width: 100%; height: 100%;/,
  )
})

test("the frame and the title card take the stage's size, 640 by 480 without one (#112)", () => {
  for (const [file, selector] of [
    ["../components/broadcast-frame/broadcast-frame.module.css", ".frame"],
    ["screens/title-card.module.css", ".card"],
  ])
    expect(rule(sheet(file), selector)).toMatch(
      /width: var\(--screen-width, 640px\); height: var\(--screen-height, 480px\);/,
    )
})
