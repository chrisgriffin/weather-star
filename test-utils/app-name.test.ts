// @vitest-environment node

import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { expect, test } from "vitest"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const read = (path: string) => readFileSync(join(root, path), "utf8")

const NAME = "VaporWeather 9000"

test("the browser tab names the app (#92)", () => {
  // The name leads the tab; #100 adds what the page is after it.
  expect(read("index.html")).toMatch(
    new RegExp(`<title>${NAME}( — [^<]+)?</title>`),
  )
})

test("the README, CLAUDE.md and docs call the app by its name (#92)", () => {
  expect(read("README.md")).toMatch(new RegExp(`^# ${NAME}\\n`))
  expect(read("CLAUDE.md")).toMatch(
    new RegExp(`^# Claude Instructions — ${NAME}\\n`),
  )
  for (const doc of ["docs/architecture.md", "docs/releasing.md"])
    expect(read(doc)).toContain(NAME)
})

// Tied to the repo, the release workflow and viewers' saved places (#92).
test("the identifiers tied to the repo keep its name (#92)", () => {
  expect(JSON.parse(read("package.json")).name).toBe("weather-star")
  expect(read(".github/workflows/claude-mention.yml")).toContain(
    "target: weather-star",
  )
  expect(read("app/weather/location.ts")).toContain('"weather-star:place"')
})
