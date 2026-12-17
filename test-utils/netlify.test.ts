import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

// Netlify hosts the site from netlify.toml (#104); GitHub Pages is retired.
const toml = readFileSync("netlify.toml", "utf8")
const SITE = "https://vaporweather9000.chrisgriffin.io/"

describe("the Netlify deploy (#104)", () => {
  it("builds the app and the Storybook under storybook/ into dist on Node 22", () => {
    expect(toml).toContain(
      'command = "npm run build && npm run build-storybook -- --output-dir dist/storybook &&',
    )
    expect(toml).toMatch(/publish = "dist"/)
    expect(toml).toMatch(/NODE_VERSION = "22"/)
  })

  it("serves the built commit as X-Commit-Ref, which the preview body waits for (#110)", () => {
    // The command's last step, as Netlify's shell runs it, writes _headers.
    const command = JSON.parse(toml.match(/^ {2}command = (".*")$/m)![1])
    const step = command.split(" && ").at(-1)!
    const dir = mkdtempSync(join(tmpdir(), "headers-"))
    mkdirSync(join(dir, "dist"))
    execFileSync("sh", ["-c", step], {
      cwd: dir,
      env: { ...process.env, COMMIT_REF: "abc123" },
    })
    expect(readFileSync(join(dir, "dist/_headers"), "utf8")).toBe(
      "/*\n  X-Commit-Ref: abc123\n",
    )
  })

  it("keeps Vite's hashed assets for a year", () => {
    expect(toml).toMatch(/for = "\/assets\/\*"/)
    expect(toml).toMatch(
      /Cache-Control = "public, max-age=31536000, immutable"/,
    )
  })

  it("has one home: the Pages workflow is gone", () => {
    expect(existsSync(".github/workflows/deploy-pages.yml")).toBe(false)
  })

  it("serves a robots.txt that allows crawling and names the sitemap", () => {
    const robots = readFileSync("public/robots.txt", "utf8")
    expect(robots).toMatch(/^User-agent: \*$/m)
    expect(robots).toMatch(/^Allow: \/$/m)
    expect(robots).toContain(`Sitemap: ${SITE}sitemap.xml`)
  })

  it("keeps the CLI's link state out of git", () => {
    expect(readFileSync(".gitignore", "utf8")).toMatch(/^\.netlify\/$/m)
  })
})
