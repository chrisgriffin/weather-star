// @vitest-environment node

import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { expect, test } from "vitest"

/**
 * Holds the lockfile to a patched glob (#30). Storybook 10.6's docgen plugin
 * asks for `glob@^13`, every one of which is vulnerable, so Dependabot cannot
 * patch it without downgrading Storybook; the `overrides` entry in
 * `package.json` lifts it. Dropping that entry brings glob 13 back and fails here.
 */
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")
const PATCHED = [14, 0, 6]

const lock = JSON.parse(readFileSync(join(ROOT, "package-lock.json"), "utf8"))
const globs = Object.entries(
  lock.packages as Record<string, { version: string }>,
).filter(([path]) => path.endsWith("node_modules/glob"))

const atLeast = (version: string, floor: number[]) => {
  const parts = version.split(/[.-]/).slice(0, 3).map(Number)
  const i = parts.findIndex((n, k) => n !== floor[k])
  return i < 0 || parts[i] > floor[i]
}

test("every glob in the lockfile is at least 14.0.6 (#30)", () => {
  expect(globs.length).toBeGreaterThan(0)
  const vulnerable = globs
    .filter(([, pkg]) => !atLeast(pkg.version, PATCHED))
    .map(([path, pkg]) => `${path}@${pkg.version}`)
  expect(vulnerable).toEqual([])
})
