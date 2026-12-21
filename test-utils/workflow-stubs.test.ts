// @vitest-environment node

import { readdirSync, readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"

/**
 * Holds the fleet stubs to what makes them work: every workflow that calls a
 * chrisgriffin/workflows body calls it at `@develop` and no file names `v1`,
 * the Evaluator gate is passed the four secrets it reads, listens on its five
 * events and grants its full permissions map, the
 * mention stub passes `OPS_GH_TOKEN` and names this repo's target, and the
 * Release PR stub passes `RELEASE_PR_TOKEN` alone. A later edit that drops a secret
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

const WORKFLOWS = readdirSync(
  new URL("../.github/workflows/", import.meta.url),
).filter(name => /\.ya?ml$/.test(name))

/** Every ref to a chrisgriffin/workflows body, quoted or not, with its `@ref`. */
function bodyRefs(source: string) {
  return [...source.matchAll(/chrisgriffin\/workflows\/[^\s"'#]+/g)].map(
    ([ref]) => ref,
  )
}

describe("every workflow stub (#28)", () => {
  test("the eight fleet stubs each call a chrisgriffin/workflows body", () => {
    expect(
      WORKFLOWS.filter(name => bodyRefs(read(name)).length > 0).sort(),
    ).toEqual([
      "build-check.yml",
      "claude-mention.yml",
      "create-github-release.yml",
      "deploy-preview.yml",
      "evaluator-gate.yml",
      "release-pr.yml",
      "storybook-check.yml",
      "sync-main-to-develop.yml",
    ])
  })

  test.each(WORKFLOWS)(
    "%s calls every chrisgriffin/workflows body at @develop",
    name => {
      for (const ref of bodyRefs(read(name))) {
        expect(ref).toMatch(
          /^chrisgriffin\/workflows\/\.github\/workflows\/_reusable-[a-z-]+\.yml@develop$/,
        )
      }
    },
  )

  // workflows#126 drops the v1 paths; a comment still naming v1 describes a
  // pin the file no longer has.
  test.each(WORKFLOWS)("%s names no v1, in a ref or a comment", name => {
    expect(read(name)).not.toMatch(/\bv1\b/)
  })
})

describe("evaluator-gate.yml", () => {
  const source = read("evaluator-gate.yml")

  test("calls the shared Evaluator gate at @develop", () => {
    expect(uses(source)).toEqual([
      `${BODIES}/_reusable-evaluator-gate.yml@develop`,
    ])
  })

  test("passes the gate its four secrets", () => {
    expect(mapUnder(source, "secrets")).toEqual({
      EVALUATOR_FIRE_TOKEN: "${{ secrets.EVALUATOR_FIRE_TOKEN }}",
      AUTOFIX_FIRE_TOKEN: "${{ secrets.AUTOFIX_FIRE_TOKEN }}",
      LOOP_APP_ID: "${{ secrets.LOOP_APP_ID }}",
      LOOP_APP_PRIVATE_KEY: "${{ secrets.LOOP_APP_PRIVATE_KEY }}",
    })
  })
})

describe("evaluator-gate.yml's events (#28)", () => {
  const source = read("evaluator-gate.yml")

  test("a finished Build Check or Storybook Check run re-gates its PR", () => {
    expect(source).toMatch(
      /^ {2}workflow_run:\n {4}workflows: \[Build Check, Storybook Check\]\n {4}types: \[completed\]$/m,
    )
  })

  test("a Routine answers with a dispatch, and only a created comment is heard", () => {
    expect(source).toMatch(/^ {2}workflow_dispatch:\n {4}inputs:\n {6}pr:$/m)
    expect(source).toMatch(/^ {2}issue_comment:\n {4}types: \[created\]$/m)
  })

  test("a PR is gated when opened, reopened, readied, drafted, pushed or edited", () => {
    const block = source.match(
      /^ {2}pull_request_target:\n {4}types:\s*\[([^\]]*)\]/m,
    )
    expect(block).not.toBeNull()
    expect(
      block![1]
        .split(",")
        .map(type => type.trim())
        .filter(Boolean),
    ).toEqual([
      "opened",
      "reopened",
      "ready_for_review",
      "converted_to_draft",
      "synchronize",
      "edited",
    ])
  })

  test("a push to develop re-gates every open PR, so the stub grants actions write", () => {
    expect(source).toMatch(/^ {2}push:\n {4}branches: \[develop\]$/m)
  })

  test("grants the gate job's five permissions plus actions write, nothing more", () => {
    expect(mapUnder(source, "permissions")).toEqual({
      actions: "write",
      checks: "read",
      contents: "read",
      issues: "write",
      "pull-requests": "write",
      statuses: "write",
    })
  })
})

describe("claude-mention.yml", () => {
  const source = read("claude-mention.yml")

  test("calls the shared mention responder at @develop", () => {
    expect(uses(source)).toEqual([
      `${BODIES}/_reusable-claude-mention.yml@develop`,
    ])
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

  test("calls the shared Release PR body at @develop", () => {
    expect(uses(source)).toEqual([`${BODIES}/_reusable-release-pr.yml@develop`])
  })

  // Without RELEASE_PR_TOKEN the body falls back to GITHUB_TOKEN, which this
  // repository does not let open a pull request, so every push to develop
  // fails at `gh pr create`. The body at develop declares no OPS_GH_TOKEN,
  // and a name it does not declare fails the run at startup (#28).
  test("#16 #28 passes RELEASE_PR_TOKEN alone", () => {
    expect(mapUnder(source, "secrets")).toEqual({
      RELEASE_PR_TOKEN: "${{ secrets.RELEASE_PR_TOKEN }}",
    })
  })
})

describe("deploy-preview.yml (#110)", () => {
  const source = read("deploy-preview.yml")

  test("calls the fleet's one preview body for this repo's Netlify site", () => {
    expect(uses(source)).toEqual([
      `${BODIES}/_reusable-deploy-preview.yml@develop`,
    ])
    expect(mapUnder(source, "with")).toEqual({ site: "vaporweather-9000" })
    expect(mapUnder(source, "secrets")).toEqual({
      NETLIFY_PREVIEW_HOOK: "${{ secrets.NETLIFY_PREVIEW_HOOK }}",
      RELEASE_PR_TOKEN: "${{ secrets.RELEASE_PR_TOKEN }}",
    })
  })
})
