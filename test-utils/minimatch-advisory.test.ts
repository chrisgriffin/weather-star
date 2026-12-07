// @vitest-environment node

import { readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"

/**
 * Every minimatch from 7.4.0 through 11.0.9 is under a security advisory
 * (GHSA-g3hv-75wg-m249 and GHSA-c859-jr93-m5j4 reach 10.x; later ones reach
 * 11.0.x up to 11.0.9), and two dependencies, `@ts-morph/common` and
 * `@typescript-eslint/typescript-estree`, still ask for `^10`, so Dependabot
 * cannot patch it and its security-update run fails. The `overrides` entry in
 * `package.json` lifts them to 11.0.10; this holds the lockfile there, so a
 * dependency bump that brings a vulnerable copy back fails here before
 * Dependabot does.
 */
const lock = JSON.parse(
  readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"),
) as { packages: Record<string, { version?: string }> }

const parse = (v: string) => v.split(".").map(Number)
const before = (a: string, b: string) => {
  const [x, y] = [parse(a), parse(b)]
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i]
  return false
}
const affected = (v: string) => !before(v, "7.4.0") && before(v, "11.0.10")

describe("minimatch advisory (#31)", () => {
  test("no installed minimatch is in an affected range", () => {
    const copies = Object.entries(lock.packages)
      .filter(([path]) => path.endsWith("node_modules/minimatch"))
      .map(([path, { version }]) => `${path}@${version}`)
    expect(copies.length).toBeGreaterThan(0)
    expect(copies.filter(c => affected(c.split("@").pop()!))).toEqual([])
  })
})
