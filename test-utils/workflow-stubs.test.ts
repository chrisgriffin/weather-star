// @vitest-environment node

import { readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"

/**
 * Holds the fleet stubs to what makes them work: each `uses:` its shared
 * body at `@v1`, the Evaluator gate is passed the four secrets it reads, the
 * mention stub passes `OPS_GH_TOKEN` and names this repo's target, and the
 * Release PR stub passes `RELEASE_PR_TOKEN`. A later edit that drops a secret
 * or changes the target leaves every other check green, so this test is what
 * catches it.
 */
const BODIES = "chrisgriffin/workflows/.github/workflows"

function read(name: string) {
  return readFileSync(
    new URL(`../.github/workflows/${name}`, import.meta.url),
    "utf8",
  )
}

/** The `key: value` pairs indented under `parent:` in the job block. */
function mapUnder(source: string, parent: string) {
  const lines = source.split("\n")
  const start = lines.findIndex(line => line.trim() === `${parent}:`)
  if (start === -1) return {}
  const indent = lines[start].search(/\S/)
  const entries: Record<string, string> = {}
  for (const line of lines.slice(start + 1)) {
    if (!line.trim() || line.trim().startsWith("#")) continue
    if (line.search(/\S/) <= indent) break
    const match = line.match(/^\s*([A-Za-z_][\w-]*):\s*(.*)$/)
    if (match) entries[match[1]] = match[2].trim()
  }
  return entries
}

/** Every `uses:` value in the file. */
function uses(source: string) {
  return [...source.matchAll(/^\s*uses:\s*(\S+)\s*$/gm)].map(([, ref]) => ref)
}

describe("evaluator-gate.yml", () => {
  const source = read("evaluator-gate.yml")

  test("calls the shared Evaluator gate at @v1", () => {
    expect(uses(source)).toEqual([`${BODIES}/_reusable-evaluator-gate.yml@v1`])
  })

  test("passes the gate its four secrets", () => {
    expect(mapUnder(source, "secrets")).toEqual({
      EVALUATOR_FIRE_TOKEN: "${{ secrets.EVALUATOR_FIRE_TOKEN }}",
      AUTOFIX_FIRE_TOKEN: "${{ secrets.AUTOFIX_FIRE_TOKEN }}",
      OPS_GH_TOKEN: "${{ secrets.OPS_GH_TOKEN }}",
      TARGET_TOKEN: "${{ secrets.RELEASE_PR_TOKEN }}",
    })
  })
})

describe("claude-mention.yml", () => {
  const source = read("claude-mention.yml")

  test("calls the shared mention responder at @v1", () => {
    expect(uses(source)).toEqual([`${BODIES}/_reusable-claude-mention.yml@v1`])
  })

  test("passes OPS_GH_TOKEN", () => {
    expect(mapUnder(source, "secrets")).toEqual({
      OPS_GH_TOKEN: "${{ secrets.OPS_GH_TOKEN }}",
    })
  })

  test("names this repo as the target", () => {
    expect(mapUnder(source, "with")).toEqual({ target: "weather-star" })
  })
})

describe("release-pr.yml", () => {
  const source = read("release-pr.yml")

  test("calls the shared Release PR body at @v1", () => {
    expect(uses(source)).toEqual([`${BODIES}/_reusable-release-pr.yml@v1`])
  })

  // Without RELEASE_PR_TOKEN the body falls back to GITHUB_TOKEN, which this
  // repository does not let open a pull request, so every push to develop
  // fails at `gh pr create`.
  test("#16 passes RELEASE_PR_TOKEN and OPS_GH_TOKEN", () => {
    expect(mapUnder(source, "secrets")).toEqual({
      RELEASE_PR_TOKEN: "${{ secrets.RELEASE_PR_TOKEN }}",
      OPS_GH_TOKEN: "${{ secrets.OPS_GH_TOKEN }}",
    })
  })
})
