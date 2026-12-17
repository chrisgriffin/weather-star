// @vitest-environment node

import { readFileSync } from "node:fs"

import { expect, test } from "vitest"

const { scripts } = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
) as { scripts: Record<string, string> }

// tokens/css/tokens.css is generated and gitignored, and the app and the
// Storybook import it, so every script that serves or builds them makes it
// first; without it a fresh checkout serves only errors (#54), and the tests
// that read it depend on another test having built it (#123).
test.each(["dev", "build", "storybook", "build-storybook", "test"])(
  "`npm run %s` builds the tokens first",
  name => {
    expect(scripts[name]).toBeDefined()
    expect(scripts[`pre${name}`]).toBe("npm run build:tokens")
  },
)

// A bare `vitest run` skips npm's pretest hook, so the vitest config builds
// the tokens itself before any test reads them (#127).
test("a bare vitest run builds the tokens first", () => {
  const read = (path: string) =>
    readFileSync(new URL(path, import.meta.url), "utf8")
  expect(read("../vite.config.ts")).toMatch(
    /globalSetup:\s*\["\.\/vitest\.global-setup\.ts"\]/,
  )
  expect(read("../vitest.global-setup.ts")).toContain(
    "tokens/scripts/build-css.mjs",
  )
})
