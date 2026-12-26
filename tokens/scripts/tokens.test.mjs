// The one check that fails if the pipeline breaks: the built CSS ships the
// semantic tier only, in both themes, and the manifest resolves every value.
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { test } from "node:test"

import { document, PRIMITIVE_IDS, semantics } from "./source.mjs"

const ROOT = new URL("../../", import.meta.url)
execFileSync(process.execPath, ["tokens/scripts/build-css.mjs"], {
  cwd: ROOT,
  stdio: "pipe",
})
const css = readFileSync(new URL("tokens/css/tokens.css", ROOT), "utf8")

test("only semantic --ws-* custom properties ship, with no var() chains left", () => {
  assert.doesNotMatch(css, /--ws-primitive-/)
  assert.doesNotMatch(css, /var\(/)
  assert.ok((css.match(/^\s*--ws-[\w-]+:/gm) || []).length > 40)
})

test("both themes are present and differ", () => {
  const dark = css.split('[data-theme="dark"]')[1]
  assert.ok(dark, 'a [data-theme="dark"] block')
  assert.match(css, /--ws-color-bg-default: rgb\(100% 100% 100%\)/)
  assert.match(dark, /--ws-color-bg-default: rgb\(5% 5% 5%\)/)
})

test("the manifest resolves every semantic token to a literal", async () => {
  const { default: manifest } = await import("./build-manifest.mjs")
  assert.ok(manifest.semantic.length > 30)
  for (const t of manifest.semantic)
    assert.doesNotMatch(t.value, /[{}]|var\(/, t.name)
  for (const theme of ["light", "dark"]) {
    assert.ok(Object.keys(manifest.themes[theme]).length >= 15)
    for (const [name, v] of Object.entries(manifest.themes[theme]))
      assert.doesNotMatch(v, /[{}]|var\(/, name)
  }
  assert.notEqual(
    manifest.themes.light["--ws-color-bg-default"],
    manifest.themes.dark["--ws-color-bg-default"],
  )
  assert.ok(manifest.primitivePalette.length > 20)
})

test("the unused broadcast panel-light token is gone (#179)", () => {
  assert.doesNotMatch(css, /--ws-color-broadcast-panel-light:/)
})

test("a spacing or radius primitive is named by its size in px (#194)", () => {
  const sized = [...PRIMITIVE_IDS].filter(id =>
    /^(spacing|radius)\.\d+$/.test(id),
  )
  assert.ok(sized.length > 15)
  for (const id of sized) {
    const [group, name] = id.split(".")
    assert.deepEqual(
      document[group][name].$value,
      { value: Number(name), unit: "px" },
      id,
    )
  }
})

test("a broadcast color has one value, every other semantic color one per theme (#194)", () => {
  const colors = (node, trail = []) =>
    "$value" in node
      ? [[trail.join("."), node]]
      : Object.entries(node).flatMap(([k, v]) => colors(v, [...trail, k]))
  const all = colors(semantics.color)
  const fixed = all.filter(([id]) => id.startsWith("broadcast."))
  assert.ok(fixed.length > 50)
  assert.ok(all.length > fixed.length)
  for (const [id, token] of all)
    assert.deepEqual(
      Object.keys(token.$extensions?.mode ?? {}),
      id.startsWith("broadcast.") ? [] : ["light", "dark"],
      id,
    )
})
