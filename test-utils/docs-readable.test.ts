// @vitest-environment node

import { readdirSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { expect, test } from "vitest"

// The README and docs are written for a person: short blocks, no walls of
// text, and none of the em dashes that read as machine-written (#161).
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")
const DOCS = [
  "README.md",
  ...readdirSync(join(ROOT, "docs"))
    .filter(name => name.endsWith(".md"))
    .map(name => `docs/${name}`),
]
const MAX_WORDS = 100

// Each paragraph or list item, code fences left out.
const blocks = (text: string) =>
  text
    .replace(/```[\s\S]*?```/g, "")
    .split(/\n\s*\n|\n(?=\s*(?:[-*]|\d+\.) )/)
    .map(block => block.trim())
    .filter(Boolean)

test.each(DOCS)(
  "%s keeps every paragraph and list item under 100 words",
  file => {
    const long = blocks(readFileSync(join(ROOT, file), "utf8"))
      .filter(block => !block.startsWith("|"))
      .filter(block => block.split(/\s+/).length > MAX_WORDS)
      .map(block => block.slice(0, 60))
    expect(long).toEqual([])
  },
)

test.each(DOCS)("%s has no em dashes", file => {
  expect(readFileSync(join(ROOT, file), "utf8")).not.toContain("—")
})
