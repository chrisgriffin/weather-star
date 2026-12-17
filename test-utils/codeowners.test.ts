// @vitest-environment node

import { execFileSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { expect, test } from "vitest"

/**
 * Holds `.github/CODEOWNERS` to its shape (#24): the owner owns every path
 * through a first `*` rule, the unowned lines after it are exactly what the
 * merge lane may merge without him, and every other rule is his, comes after
 * those (the last matching pattern wins on GitHub) and names a path that exists.
 * A glob is not checked for a path; an unanchored name matches at any depth.
 */
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")
const OWNER = "@chrisgriffin"

const rules = readFileSync(join(ROOT, ".github/CODEOWNERS"), "utf8")
  .split("\n")
  .map(line => line.replace(/#.*/, "").trim())
  .filter(Boolean)
  .map(line => line.split(/\s+/))
const unowned = rules.filter(([, ...owners]) => !owners.length)
const lastUnowned = rules.map(rule => rule.length).lastIndexOf(1)
const handedBack = rules.slice(1).filter(([, ...owners]) => owners.length)

test(`the first CODEOWNERS rule gives ${OWNER} every path`, () => {
  expect(rules[0]).toEqual(["*", OWNER])
})

test("the unowned CODEOWNERS rules are exactly the merge lane's exceptions", () => {
  expect(unowned.map(([pattern]) => pattern)).toEqual([
    "*.md",
    "/docs/",
    "/specs/",
    "package.json",
    "package-lock.json",
  ])
})

test(`every other CODEOWNERS rule is ${OWNER}'s and comes after the exceptions`, () => {
  for (const rule of handedBack) {
    expect(rule.slice(1), `owners of ${rule[0]}`).toEqual([OWNER])
    expect(rules.indexOf(rule), rule[0]).toBeGreaterThan(lastUnowned)
  }
})

/**
 * Whether a CODEOWNERS pattern names a path in `files` (repo-relative,
 * tracked) or under `root`. A glob (`*`, `?`, `[`) is not checked and counts
 * as found. A pattern with a slash before its end is anchored at the root; one
 * without (`SKILL.md`, `dist/`) matches a file or directory of that name at
 * any depth, as GitHub reads it.
 */
function patternExists(pattern: string, files: string[], root: string) {
  if (/[*?[]/.test(pattern)) return true
  const path = pattern.replace(/\/+$/, "")
  if (path.includes("/")) return existsSync(join(root, path.replace(/^\//, "")))
  return files.some(file => file.split("/").includes(path))
}

const tracked = execFileSync("git", ["ls-files"], {
  cwd: ROOT,
  encoding: "utf8",
})
  .split("\n")
  .filter(Boolean)

test("every path CODEOWNERS hands back exists", () => {
  for (const [pattern] of handedBack)
    expect(patternExists(pattern, tracked, ROOT), pattern).toBe(true)
})

test("a handed-back glob is not checked and an unanchored name matches at any depth", () => {
  const files = ["a/b/SKILL.md", "src/app.ts"]
  for (const glob of ["/.claude/**/*.md", "*.ts", "file?.md", "[ab].md"])
    expect(patternExists(glob, files, ROOT), glob).toBe(true)
  for (const name of ["SKILL.md", "b", "b/", "src/"])
    expect(patternExists(name, files, ROOT), name).toBe(true)
  for (const missing of ["NOPE.md", "c/", "/SKILL.md", "/no/such/path"])
    expect(patternExists(missing, files, ROOT), missing).toBe(false)
  expect(patternExists("/package.json", files, ROOT)).toBe(true)
})

test(`CODEOWNERS gives ${OWNER} every CLAUDE.md, after the exceptions (#26)`, () => {
  const rule = rules.find(([pattern]) => pattern === "CLAUDE.md")
  expect(rule, "an unanchored CLAUDE.md rule").toEqual(["CLAUDE.md", OWNER])
  expect(rules.indexOf(rule!)).toBeGreaterThan(lastUnowned)
})
