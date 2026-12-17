// @vitest-environment jsdom

import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { expect, test } from "vitest"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const read = (path: string) => readFileSync(join(root, path), "utf8")

const SITE = "https://vaporweather9000.chrisgriffin.io/"
const NAME = "VaporWeather 9000"

const page = new DOMParser().parseFromString(read("index.html"), "text/html")
const meta = (key: string) =>
  page
    .querySelector(`meta[name="${key}"], meta[property="${key}"]`)
    ?.getAttribute("content")

test("the head names the page, its address and its preview for search and sharing (#100)", () => {
  expect(page.title).toMatch(new RegExp(`^${NAME}`))
  expect(page.documentElement.lang).toBe("en")
  const description = meta("description")!
  expect(description.length).toBeGreaterThanOrEqual(120)
  expect(description.length).toBeLessThanOrEqual(260)
  expect(description).toContain(NAME)
  const canonical = page.querySelectorAll('link[rel="canonical"]')
  expect(canonical).toHaveLength(1)
  expect(canonical[0].getAttribute("href")).toBe(SITE)
  expect(meta("robots")).not.toMatch(/noindex|nosnippet/)
  expect(meta("viewport")).toContain("width=device-width")
  expect(meta("og:url")).toBe(SITE)
  expect(meta("og:title")).toBe(NAME)
  expect(meta("og:description")).toBe(description)
  expect(meta("og:image")).toBe(`${SITE}og-image.png`)
  expect(meta("twitter:card")).toBe("summary_large_image")
  expect(meta("twitter:image")).toBe(meta("og:image"))
})

test("the structured data is a free WebApplication named as the visible heading (#100)", () => {
  const scripts = page.querySelectorAll('script[type="application/ld+json"]')
  expect(scripts).toHaveLength(1)
  const data = JSON.parse(scripts[0].textContent!) as Record<string, unknown>
  expect(data).toMatchObject({
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: NAME,
    url: SITE,
    description: meta("description"),
    applicationCategory: "WeatherApplication",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0" },
  })
  expect(page.querySelector("#root h1")?.textContent).toBe(NAME)
})

test("without the script, the page says what the app does and cites its data sources (#100)", () => {
  const fallback = page.querySelector("#root main")!
  const text = fallback.textContent!.replace(/\s+/g, " ")
  for (const screen of [
    "Current Conditions",
    "Local Forecast",
    "Extended Forecast",
    "Local Radar",
    "Travel Forecast",
  ])
    expect(text).toContain(screen)
  const links = [...fallback.querySelectorAll("a")].map(a => a.href)
  expect(links).toEqual(
    expect.arrayContaining([
      "https://www.weather.gov/documentation/services-web-api",
      "https://mesonet.agron.iastate.edu/ogc/",
      "https://open-meteo.com/en/docs/geocoding-api",
    ]),
  )
  // The app replaces it on mount: createRoot(#root).render.
  expect(read("app/main.tsx")).toContain(
    'createRoot(document.getElementById("root")!)',
  )
})

test("the sitemap lists the site's address (#100)", () => {
  const sitemap = new DOMParser().parseFromString(
    read("public/sitemap.xml"),
    "application/xml",
  )
  expect(sitemap.querySelector("parsererror")).toBeNull()
  expect(
    [...sitemap.querySelectorAll("url > loc")].map(l => l.textContent),
  ).toEqual([SITE])
})

test("llms.txt follows the convention: a heading, a summary, and sections of links (#100)", () => {
  const lines = read("public/llms.txt").split("\n")
  expect(lines[0]).toBe(`# ${NAME}`)
  expect(lines.find(l => l.startsWith("> "))).toBeDefined()
  expect(lines.filter(l => l.startsWith("## ")).length).toBeGreaterThanOrEqual(
    2,
  )
  expect(lines).toContain(
    `- [${NAME}](${SITE}): the app itself; add \`?lat=<latitude>&lon=<longitude>\` to open it on a place.`,
  )
  expect(lines.length).toBeLessThan(200)
})

test("the preview image is a 1200 by 630 PNG (#100)", () => {
  const png = readFileSync(join(root, "public/og-image.png"))
  expect(png.subarray(1, 4).toString()).toBe("PNG")
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630])
})

test("the page starts in the tube's black, and the description is never shown, only read by crawlers (#145)", () => {
  const tokens = read("tokens/css/tokens.css")
  const token = (name: string) =>
    new RegExp(`--ws-${name}:\\s*([^;]+);`).exec(tokens)![1]!.trim()
  const style = /<style>([\s\S]*?)<\/style>/.exec(page.head.innerHTML)![1]!
  expect(style).toContain(
    `html {\n        background: ${token("color-broadcast-shadow")};`,
  )
  expect(style).toMatch(/#root > main\[data-crawler-copy\] \{\s*display: none;/)
  expect(page.head.innerHTML).not.toContain("<noscript>")
  // Still in the HTML for a crawler.
  expect(page.querySelector("#root > main h1")?.textContent).toBe(NAME)
})
