import { readFileSync } from "node:fs"

import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { DEFAULT_SETTINGS } from "./settings"
import { SettingsPanel } from "./settings-panel"

const portland = {
  name: "Portland, Oregon",
  latitude: 45.52,
  longitude: -122.68,
}
const maine = { name: "Portland, Maine", latitude: 43.66, longitude: -70.26 }

function setup(overrides = {}) {
  const props = {
    settings: DEFAULT_SETTINGS,
    onChange: vi.fn(),
    onChoose: vi.fn(),
    onAskBrowser: vi.fn().mockResolvedValue(true),
    search: vi.fn().mockResolvedValue([portland, maine]),
    ...overrides,
  }
  render(<SettingsPanel {...props} />)
  return { ...props, user: userEvent.setup() }
}

test("searches a city, offers the matches, and hands back the one picked (#47)", async () => {
  const { user, search, onChoose } = setup()
  await user.click(screen.getByRole("button", { name: "Settings" }))
  await user.type(screen.getByLabelText("Location"), "Portland{Enter}")
  expect(search).toHaveBeenCalledWith("Portland")
  await user.click(screen.getByRole("button", { name: "Portland, Maine" }))
  expect(onChoose).toHaveBeenCalledWith(maine)
  expect(screen.queryByRole("dialog")).toBeNull()
  expect(screen.getByRole("button", { name: "Settings" })).toHaveFocus()
})

test("says when nothing matches, and when the search fails (#47)", async () => {
  const search = vi
    .fn()
    .mockResolvedValueOnce([])
    .mockRejectedValueOnce(new Error("The place search answered 500"))
  const { user } = setup({ search })
  await user.click(screen.getByRole("button", { name: "Settings" }))
  await user.type(screen.getByLabelText("Location"), "Nowhere{Enter}")
  expect(screen.getByRole("status")).toHaveTextContent("No US place matches")
  await user.click(screen.getByRole("button", { name: "Search" }))
  expect(screen.getByRole("status")).toHaveTextContent("answered 500")
})

test("asks the browser, and says so when it will not share (#47)", async () => {
  const onAskBrowser = vi
    .fn()
    .mockResolvedValueOnce(false)
    .mockResolvedValue(true)
  const { user } = setup({ onAskBrowser })
  await user.click(screen.getByRole("button", { name: "Settings" }))
  await user.click(screen.getByRole("button", { name: "Use my location" }))
  expect(screen.getByRole("status")).toHaveTextContent("did not share")
  await user.click(screen.getByRole("button", { name: "Use my location" }))
  expect(screen.queryByRole("dialog")).toBeNull()
})

test("Escape closes it", async () => {
  const { user } = setup()
  await user.click(screen.getByRole("button", { name: "Settings" }))
  await user.keyboard("{Escape}")
  expect(screen.queryByRole("dialog")).toBeNull()
})

test("closing hands focus back to Settings, not to what sits beside it (#125)", async () => {
  const { user, onChoose } = setup({
    beside: <button type="button">Pause music</button>,
  })
  await user.click(screen.getByRole("button", { name: "Settings" }))
  await user.keyboard("{Escape}")
  expect(screen.getByRole("button", { name: "Settings" })).toHaveFocus()

  await user.click(screen.getByRole("button", { name: "Settings" }))
  await user.type(screen.getByLabelText("Location"), "Portland{Enter}")
  await user.click(screen.getByRole("button", { name: "Portland, Maine" }))
  expect(onChoose).toHaveBeenCalledWith(maine)
  expect(screen.getByRole("button", { name: "Settings" })).toHaveFocus()
})

test("has no accessibility violations, closed or open with matches", async () => {
  const { user } = setup()
  await expectNoViolations(document.body)
  await user.click(screen.getByRole("button", { name: "Settings" }))
  await user.type(screen.getByLabelText("Location"), "Portland{Enter}")
  await screen.findByRole("button", { name: "Portland, Oregon" })
  await expectNoViolations(document.body)
})

test("the opener is a gear icon named Settings, and stays in sight however long it is left alone (#131)", () => {
  vi.useFakeTimers()
  try {
    setup()
    const opener = screen.getByRole("button", { name: "Settings" })
    expect(opener).toHaveAttribute("title", "Settings")
    expect(opener.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
    act(() => vi.advanceTimersByTime(60_000))
    expect(opener.parentElement).not.toHaveAttribute("data-idle")
  } finally {
    vi.useRealTimers()
  }
})

test("opens on the chosen units, and offers units, the clock and the CRT effect (#94, #118)", async () => {
  const { user } = setup({
    settings: { units: "metric", clock: "24", crt: "off" },
  })
  await user.click(screen.getByRole("button", { name: "Settings" }))
  expect(screen.getByRole("dialog", { name: "Settings" })).toBeInTheDocument()
  const units = screen.getByRole("group", { name: "Units" })
  const clock = screen.getByRole("group", { name: "Clock" })
  expect(screen.getByRole("radio", { name: "Metric (°C, km/h)" })).toBeChecked()
  expect(screen.getByRole("radio", { name: "Metric (°C, km/h)" })).toHaveFocus()
  expect(screen.getByRole("radio", { name: "24-hour" })).toBeChecked()
  expect(units).toContainElement(
    screen.getByRole("radio", { name: "Imperial (°F, mph)" }),
  )
  expect(clock).toContainElement(screen.getByRole("radio", { name: "12-hour" }))
  const crt = screen.getByRole("group", { name: "CRT effect" })
  expect(crt).toContainElement(screen.getByRole("radio", { name: "Off" }))
  expect(screen.getByRole("radio", { name: "Off" })).toBeChecked()
  expect(crt).toContainElement(screen.getByRole("radio", { name: "On" }))
  expect(screen.getByLabelText("Location")).toBeInTheDocument()
  expect(screen.queryByRole("button", { name: "Change location" })).toBeNull()
})

test("a pick hands back the one choice changed, and leaves the panel open (#94)", async () => {
  const { user, onChange } = setup()
  await user.click(screen.getByRole("button", { name: "Settings" }))
  await user.click(screen.getByRole("radio", { name: "Metric (°C, km/h)" }))
  expect(onChange).toHaveBeenLastCalledWith({ units: "metric" })
  await user.click(screen.getByRole("radio", { name: "24-hour" }))
  expect(onChange).toHaveBeenLastCalledWith({ clock: "24" })
  await user.click(screen.getByRole("radio", { name: "Off" }))
  expect(onChange).toHaveBeenLastCalledWith({ crt: "off" })
  expect(screen.getByRole("dialog", { name: "Settings" })).toBeInTheDocument()
})

test("the dialog never grows past a short window's top: it scrolls instead (#118)", async () => {
  const { readFileSync } = await import("node:fs")
  const css = readFileSync("app/settings-panel.module.css", "utf8").replace(
    /\/\*[\s\S]*?\*\//g,
    "",
  )
  const panel = css.match(/\n\.panel\s*{([^}]*)}/)![1].replace(/\s+/g, " ")
  expect(panel).toMatch(
    /max-height: calc\( 100vh - 4 \* var\(--ws-inset-md\) - 2 \* var\(--ws-border-width-thin\) \);/,
  )
  expect(panel).toContain("overflow-y: auto;")
})

test("the panel credits the music, linking the artist and the license (#125)", async () => {
  const { user } = setup()
  await user.click(screen.getByRole("button", { name: "Settings" }))
  expect(screen.getByRole("link", { name: "Purrple Cat" })).toHaveAttribute(
    "href",
    "https://purrplecat.itch.io",
  )
  expect(screen.getByRole("link", { name: "CC BY 4.0" })).toHaveAttribute(
    "href",
    "https://creativecommons.org/licenses/by/4.0/",
  )
})

test("what comes beside the opener sits in its corner (#125)", () => {
  setup({ beside: <button type="button">Play music</button> })
  const box = screen.getByRole("button", { name: "Settings" }).parentElement!
  expect(box).toContainElement(
    screen.getByRole("button", { name: "Play music" }),
  )
})

test("an x at the panel's top closes it, and is its only close button (#141)", async () => {
  const { user } = setup()
  await user.click(screen.getByRole("button", { name: "Settings" }))
  const dialog = screen.getByRole("dialog", { name: "Settings" })
  const close = screen.getByRole("button", { name: "Close settings" })
  expect(dialog.firstElementChild).toBe(close)
  expect(close).toHaveAttribute("title", "Close")
  expect(close).toHaveTextContent("")
  expect(close.querySelector("svg")).not.toBeNull()
  expect(screen.queryByRole("button", { name: "Close" })).toBeNull()
  // In the panel's top corner, taking no row of its own.
  const css = readFileSync("app/settings-panel.module.css", "utf8")
  expect(/\.close \{([^}]*)\}/.exec(css)![1]).toMatch(
    /position: absolute;\s*inset: var\(--ws-inset-xs\) var\(--ws-inset-xs\) auto auto;/,
  )
  await user.click(close)
  expect(screen.queryByRole("dialog")).toBeNull()
})

test("Use my location is the locate icon, left of the Location field, with Search on the same row (#149)", async () => {
  const { user } = setup()
  await user.click(screen.getByRole("button", { name: "Settings" }))
  const locate = screen.getByRole("button", { name: "Use my location" })
  expect(locate).toHaveAttribute("title", "Use my location")
  expect(locate).toHaveTextContent("")
  expect(locate.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
  const field = screen.getByLabelText("Location")
  const search = screen.getByRole("button", { name: "Search" })
  const row = field.parentElement
  expect(row).toBe(locate.parentElement)
  expect(row).toBe(search.parentElement)
  const order = [...(row?.children ?? [])]
  expect(order.indexOf(locate)).toBe(order.indexOf(field) - 1)
  expect(order.indexOf(search)).toBe(order.indexOf(field) + 1)
  expect(
    screen.getAllByRole("button", { name: "Use my location" }),
  ).toHaveLength(1)
  const css = readFileSync("app/settings-panel.module.css", "utf8")
  expect(css).toMatch(
    /\.search\s*{[^}]*grid-template-columns:\s*auto minmax\(0, 1fr\) auto/,
  )
  expect(css).toMatch(/\.input\s*{[^}]*min-width:\s*0/)
  // Its width counts its padding and border, so it stays on a 320px screen.
  expect(css).toMatch(/\.panel\s*{[^}]*box-sizing:\s*border-box/)
})
