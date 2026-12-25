// @vitest-environment node

import { spawnSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { expect, test } from "vitest"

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

// With no baseline the edit hook records whatever drift it finds on its first
// run and lets it through, so in a fresh checkout the first bad edit would pass.
test("the edit hook starts from an empty baseline", () => {
  const baseline = join(ROOT, ".design-delta", "hook-baseline.json")
  expect(JSON.parse(readFileSync(baseline, "utf8"))).toEqual([])
})
