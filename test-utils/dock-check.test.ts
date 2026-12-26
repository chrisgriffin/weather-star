// @vitest-environment node

import { spawnSync } from "node:child_process"
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { afterEach, beforeEach, expect, test } from "vitest"

const ROOT = fileURLToPath(new URL("..", import.meta.url))
const BIN = join(ROOT, "node_modules", ".bin", "design-delta")

// The hook, the skill stubs and the AGENTS.md section are copies the installed
// engine writes, so a version bump that skips `design-delta dock` leaves them
// describing the old one.
test("the files design-delta dock generates match the installed version", () => {
  const dock = spawnSync(BIN, ["dock", "--check"], {
    cwd: ROOT,
    encoding: "utf8",
  })
  expect(dock.status, dock.stdout + dock.stderr).toBe(0)
}, 60_000)

/**
 * Holds the edit hook to a fresh checkout, where no baseline exists yet: the
 * first bad edit is blocked and named, whichever folder the shell is in. It
 * runs the commands `.claude/settings.json` wires, so an entry dropped there
 * fails here too.
 */
const BASELINE = ".design-delta/hook-baseline.json"
const STYLES = "components/badge/badge.module.css"
const COLOR = "--ws-color-fg-default"
const DRIFT = "styles/token-mismatch  badge.root"

type Settings = {
  hooks: Record<string, { matcher: string; hooks: { command: string }[] }[]>
}
const { hooks } = JSON.parse(
  readFileSync(join(ROOT, ".claude", "settings.json"), "utf8"),
) as Settings

let project: string

beforeEach(() => {
  project = mkdtempSync(join(tmpdir(), "dock-check-"))
  for (const path of ["design-delta.json", ".claude", "components", "tokens"]) {
    cpSync(join(ROOT, path), join(project, path), { recursive: true })
  }
  mkdirSync(join(project, "app"))
  symlinkSync(join(ROOT, "node_modules"), join(project, "node_modules"))
})

afterEach(() => {
  rmSync(project, { recursive: true, force: true })
})

/** Runs the design-delta command wired for `event`, as Claude Code does. */
const runHook = (event: string, folder: string) => {
  const command = hooks[event]
    ?.filter(entry => entry.matcher.split("|").includes("Edit"))
    .flatMap(entry => entry.hooks)
    .find(hook => hook.command.includes("design-delta-verify"))?.command
  if (!command) throw new Error(`no design-delta hook is wired for ${event}`)
  return spawnSync(command, {
    cwd: join(project, folder),
    encoding: "utf8",
    env: { ...process.env, CLAUDE_PROJECT_DIR: project },
    shell: true,
  })
}

/** The first edit in a fresh checkout: `to` replaces `from` in the badge's styles. */
const firstEdit = (from: string, to: string, folder: string) => {
  const before = runHook("PreToolUse", folder)
  expect(before.status, before.stderr).toBe(0)
  const path = join(project, STYLES)
  const styles = readFileSync(path, "utf8")
  expect(styles).toContain(from)
  writeFileSync(path, styles.replace(from, to))
  return runHook("PostToolUse", folder)
}

test.each([
  ["the project root", "."],
  ["a subfolder", "app"],
])(
  "the edit hook blocks and names a bad first edit from %s",
  (_, folder) => {
    const after = firstEdit(COLOR, "--ws-color-danger-default", folder)
    expect(after.status, after.stderr).toBe(2)
    expect(after.stderr).toContain("drift introduced since the last check")
    expect(after.stderr).toContain(DRIFT)
    expect(existsSync(join(project, "app", ".design-delta"))).toBe(false)
  },
  60_000,
)

// Without `--before-edit` the hook would refuse the very edit that fixes drift.
test("the edit hook never blocks before an edit", () => {
  firstEdit(COLOR, "--ws-color-danger-default", ".")
  const before = runHook("PreToolUse", ".")
  expect(before.status, before.stderr).toBe(0)
}, 60_000)

test("the edit hook passes a clean first edit", () => {
  const after = firstEdit(".badge {", "/* A clean edit. */\n.badge {", ".")
  expect(after.status, after.stderr).toBe(0)
  expect(after.stderr).toBe("")
}, 60_000)

// The hook writes its baseline into the checkout, by way of a temporary file.
test.each([BASELINE, `${BASELINE}.123.tmp`])("git ignores %s", path => {
  const ignored = spawnSync("git", ["check-ignore", path], { cwd: ROOT })
  expect(ignored.status).toBe(0)
})
