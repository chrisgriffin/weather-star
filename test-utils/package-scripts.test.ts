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
