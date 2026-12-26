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
 * Holds the edit hook to a fresh checkout: a bad first edit is blocked and
 * named, whichever folder the shell is in, and so is drift that was there
 * before it. The committed empty baseline is what keeps both blocked: with no
 * baseline, the hook records the drift it finds and then lets it through.
 */
const BASELINE = ".design-delta/hook-baseline.json"
const STYLES = "components/badge/badge.module.css"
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
  for (const path of [
    "design-delta.json",
    BASELINE,
    ".claude",
    "components",
    "tokens",
  ]) {
    cpSync(join(ROOT, path), join(project, path), { recursive: true })
  }
  mkdirSync(join(project, "app"))
  symlinkSync(join(ROOT, "node_modules"), join(project, "node_modules"))
})

afterEach(() => {
  rmSync(project, { recursive: true, force: true })
})

/** Replaces `from` with `to` in the badge's stylesheet. */
const edit = (from: string, to: string) => {
  const path = join(project, STYLES)
  const styles = readFileSync(path, "utf8")
  expect(styles).toContain(from)
  writeFileSync(path, styles.replace(from, to))
}
const badEdit = () =>
  edit("--ws-color-fg-default", "--ws-color-fg-error-default")
const cleanEdit = () => edit(".badge {", "/* A clean edit. */\n.badge {")

/** Runs the command `.claude/settings.json` wires after an edit, as Claude Code does. */
const runHook = (folder = ".") => {
  const command = hooks.PostToolUse?.filter(entry =>
    entry.matcher.split("|").includes("Edit"),
  )
    .flatMap(entry => entry.hooks)
    .find(hook => hook.command.includes("design-delta-verify"))?.command
  if (!command) throw new Error("no design-delta hook is wired after an edit")
  return spawnSync(command, {
    cwd: join(project, folder),
    encoding: "utf8",
    env: { ...process.env, CLAUDE_PROJECT_DIR: project },
    shell: true,
  })
}

test("the edit hook starts from an empty baseline, committed", () => {
  expect(JSON.parse(readFileSync(join(ROOT, BASELINE), "utf8"))).toEqual([])
  const ignored = spawnSync("git", ["check-ignore", "--no-index", BASELINE], {
    cwd: ROOT,
  })
  expect(ignored.status, "git ignores the baseline").toBe(1)
})

test.each([
  ["the project root", "."],
  ["a subfolder", "app"],
])(
  "the edit hook blocks and names a bad first edit from %s",
  (_, folder) => {
    badEdit()
    const after = runHook(folder)
    expect(after.status, after.stderr).toBe(2)
    expect(after.stderr).toContain(DRIFT)
    expect(existsSync(join(project, "app", ".design-delta"))).toBe(false)
  },
  60_000,
)

test("the edit hook keeps blocking drift from before the first edit", () => {
  badEdit()
  cleanEdit()
  for (const run of [runHook(), runHook()]) {
    expect(run.status, run.stderr).toBe(2)
    expect(run.stderr).toContain(DRIFT)
  }
}, 60_000)

test("the edit hook passes a clean first edit and leaves the baseline as it was", () => {
  cleanEdit()
  const after = runHook()
  expect(after.status, after.stderr).toBe(0)
  expect(after.stderr).toBe("")
  expect(readFileSync(join(project, BASELINE), "utf8")).toBe(
    readFileSync(join(ROOT, BASELINE), "utf8"),
  )
}, 60_000)
