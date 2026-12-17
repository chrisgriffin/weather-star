// @vitest-environment node

import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { resolveConfig } from "prettier"
import { expect, test } from "vitest"

/**
 * Holds this repo to the shared Prettier config's `proseWrap: "never"` (#21):
 * a Markdown paragraph is one line, so `prettier --check` refuses a hard break
 * typed inside one. A `@chrisgriffin/config` older than v1.1.0 fails here.
 */
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")

test("Markdown resolves to proseWrap never (#21)", async () => {
  const config = await resolveConfig(join(ROOT, "README.md"))
  expect(config?.proseWrap).toBe("never")
})
