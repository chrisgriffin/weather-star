import { existsSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

// Netlify hosts the site from netlify.toml (#104); GitHub Pages is retired.
const toml = readFileSync("netlify.toml", "utf8")
const SITE = "https://vaporweather-9000.netlify.app/"

describe("the Netlify deploy (#104)", () => {
  it("builds the app and the Storybook under storybook/ into dist on Node 22", () => {
    expect(toml).toMatch(
      /command = "npm run build && npm run build-storybook -- --output-dir dist\/storybook"/,
    )
    expect(toml).toMatch(/publish = "dist"/)
    expect(toml).toMatch(/NODE_VERSION = "22"/)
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
