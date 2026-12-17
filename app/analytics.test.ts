import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { build, type Rolldown } from "vite"
import { afterAll, describe, expect, test } from "vitest"
import { analytics, gtagTags, withoutAnalytics } from "./analytics"

const ID = "G-EFXVPP4L26"
const GTAG = `https://www.googletagmanager.com/gtag/js?id=${ID}`

// Builds a bare page through Vite with the plugin, as `npm run build` does
// with the app, and returns the built index.html.
const root = mkdtempSync(join(tmpdir(), "analytics-"))
writeFileSync(
  join(root, "index.html"),
  "<!doctype html><html><head><title>t</title></head><body></body></html>",
)
afterAll(() => rmSync(root, { recursive: true, force: true }))

async function builtPage(id: string | undefined): Promise<string> {
  const out = (await build({
    root,
    configFile: false,
    logLevel: "silent",
    plugins: [analytics(id)],
    build: { write: false, outDir: join(root, "dist") },
  })) as Rolldown.RolldownOutput
  const page = out.output.find(file => file.fileName === "index.html")
  if (page?.type !== "asset") throw new Error("no index.html built")
  return String(page.source)
}

describe("Google Analytics (#156)", () => {
  test("a build given the ID loads gtag.js and configures it in the head", async () => {
    const html = await builtPage(ID)
    const head = html.slice(0, html.indexOf("</head>"))
    expect(head).toContain(`<script async src="${GTAG}"></script>`)
    expect(head).toContain(`gtag("config","${ID}")`)
  })

  test("a build with no ID, as a preview or a local one, carries no tag", async () => {
    const html = await builtPage(undefined)
    expect(html).not.toContain("googletagmanager")
    expect(html).not.toContain("gtag")
  })

  test("only a GA4 measurement ID is written into the page", () => {
    expect(() => gtagTags('G-1"><script>')).toThrow(/measurement ID/)
    expect(() => gtagTags("UA-12345-1")).toThrow(/measurement ID/)
  })

  test("the Storybook turns the plugin off, however nested, and keeps the rest", () => {
    const other = { name: "other" }
    expect([[analytics(ID), other], other].map(withoutAnalytics)).toEqual([
      [false, other],
      other,
    ])
    expect(readFileSync(".storybook/main.ts", "utf8")).toMatch(
      /plugins:\s*config\.plugins\?\.map\(withoutAnalytics\)/,
    )
  })

  test("Netlify sets the ID for production builds alone, and Vite passes it on", () => {
    const toml = readFileSync("netlify.toml", "utf8")
    const sets = [...toml.matchAll(/GA_MEASUREMENT_ID\s*=\s*"([^"]+)"/g)]
    expect(sets.map(m => m[1])).toEqual([ID])
    const section = toml
      .slice(0, sets[0].index)
      .match(/\[[^\]\n]+\]/g)
      ?.at(-1)
    expect(section).toBe("[context.production.environment]")
    expect(readFileSync("vite.config.ts", "utf8")).toMatch(
      /analytics\(process\.env\.GA_MEASUREMENT_ID\)/,
    )
  })
})
