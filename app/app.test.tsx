import { act, render, screen, within } from "@testing-library/react"
import type { UserEvent } from "@testing-library/user-event"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { App } from "./app"
import { fakeNwsFetch } from "./weather/fixtures"

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(fakeNwsFetch()))
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
  localStorage.clear()
})

const heading = () => screen.getByRole("heading", { level: 1 }).textContent

/** Presses the right arrow, which steps the cycle one page on. */
const step = () =>
  act(() => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }))
  })

/** A promise that stays pending until `release` is called. */
const hold = () => {
  let release = () => {}
  const held = new Promise<void>(resolve => (release = resolve))
  return { held, release }
}

/** Searches the settings dialog for Portland and picks Portland, Oregon. */
const choosePortland = async (user: UserEvent) => {
  await user.click(screen.getByRole("button", { name: "Settings" }))
  await user.type(screen.getByLabelText("Location"), "Portland{Enter}")
  await user.click(
    await screen.findByRole("button", { name: "Portland, Oregon" }),
  )
}

test("opens on the title card, then Current Conditions for the default place from live data", async () => {
  render(<App introMs={0} />)
  expect(heading()).toBe("Local Forecast")
  expect(screen.getByRole("status")).toHaveTextContent("Getting the weather…")
  expect(await screen.findByText("54°")).toBeInTheDocument()
  expect(heading()).toBe("Current Conditions")
  expect(screen.getByText("Conditions at Atlanta, GA")).toBeInTheDocument()
  expect(document.querySelector(".logo")).toHaveTextContent("VaporWeather 9000")
  expect(fetch).toHaveBeenCalledWith(
    "https://api.weather.gov/points/33.7490,-84.3880",
    expect.anything(),
  )
})

test("the arrow keys walk the cycle: local forecast, extended, travel (#47)", async () => {
  render(<App introMs={0} />)
  await screen.findByText("54°")
  await screen.findAllByText(/Atlanta/)
  // Wait for the forecast and the travel cities, which load beside the conditions.
  await vi.waitFor(() => {
    step()
    expect(heading()).toBe("Local Forecast")
  })
  expect(screen.getByText("WIND CHILL ADVISORY").parentElement).toHaveClass(
    "alert",
  )
  expect(screen.getByText(/^TODAY\.\.\./)).toBeInTheDocument()
  // A period runs onto as many pages as its words need (#66).
  const stepTo = (found: () => boolean) => {
    for (let i = 0; i < 12 && !found(); i++) step()
    expect(found()).toBe(true)
  }
  stepTo(() => screen.queryByText(/^TONIGHT\.\.\./) !== null)
  expect(heading()).toBe("Local Forecast")
  stepTo(() => heading() === "Atlanta Extended Forecast")
  step()
  expect(heading()).toBe("Local Radar")
  expect(
    screen.getByRole("figure", { name: "Radar around Atlanta" }),
  ).toBeInTheDocument()
  await vi.waitFor(() => {
    step()
    expect(heading()).toMatch(/^Travel Forecast For /)
  })
  expect(screen.getByRole("row", { name: /Boston/ })).toBeInTheDocument()
  // Off Current Conditions, the bar is the ads' marquee (#56).
  expect(document.querySelector(".crawl")).toHaveTextContent(/555-01\d\d/)
  expect(screen.queryByText("Conditions at Atlanta, GA")).toBeNull()
})

test("in development, the dev controls step and pause the cycle (#78)", async () => {
  const { userEvent } = await import("@testing-library/user-event")
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  vi.useFakeTimers({ shouldAdvanceTime: true })
  render(<App introMs={0} dev />)
  await screen.findByText("54°")
  const controls = screen.getByRole("complementary", { name: "Dev controls" })
  expect(within(controls).getByText(/^1\/\d+ current$/)).toBeInTheDocument()
  await user.click(screen.getByRole("button", { name: "Pause" }))
  act(() => vi.advanceTimersByTime(60_000))
  expect(heading()).toBe("Current Conditions")
  await user.click(screen.getByRole("button", { name: "Previous screen" }))
  expect(heading()).toMatch(/^Travel Forecast For |^Local Radar$/)
  await user.click(screen.getByRole("button", { name: "Next screen" }))
  expect(heading()).toBe("Current Conditions")
  expect(within(controls).getByText(/^1\/\d+ current$/)).toBeInTheDocument()
  await user.click(screen.getByRole("button", { name: "Resume" }))
  act(() => vi.advanceTimersByTime(10_000))
  expect(heading()).not.toBe("Current Conditions")
})

test("paused on the radar, the screen holds while the forecast loads ahead of it (#78)", async () => {
  const { userEvent } = await import("@testing-library/user-event")
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const live = fakeNwsFetch()
  const { held, release } = hold()
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input).endsWith("/forecast")) await held
      return live(input, init)
    }),
  )
  render(<App introMs={0} dev />)
  await screen.findByText("54°")
  const controls = screen.getByRole("complementary", { name: "Dev controls" })
  await user.click(screen.getByRole("button", { name: "Pause" }))
  while (heading() !== "Local Radar")
    await user.click(screen.getByRole("button", { name: "Next screen" }))
  await act(async () => release())
  await vi.waitFor(() =>
    expect(within(controls).getByText(/ radar$/).textContent).not.toMatch(
      /^3\//,
    ),
  )
  expect(heading()).toBe("Local Radar")
})

test("a production build shows no dev controls (#78)", async () => {
  render(<App introMs={0} dev={false} />)
  await screen.findByText("54°")
  expect(
    screen.queryByRole("complementary", { name: "Dev controls" }),
  ).toBeNull()
})

test("a screen that throws leaves the title card saying the weather is unavailable, and the place picker (#88)", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  const screens = await import("./screens/extended-forecast")
  vi.spyOn(screens, "ExtendedForecastPanel").mockImplementation(() => {
    throw new Error("boom")
  })
  render(<App introMs={0} dev={false} />)
  await screen.findByText("54°")
  await vi.waitFor(() => {
    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }))
    })
    expect(screen.getByRole("status")).toHaveTextContent("Weather unavailable")
  })
  expect(screen.getByRole("status")).not.toHaveClass("hidden")
  expect(
    screen.getByRole("complementary", { name: "Settings" }),
  ).toBeInTheDocument()
})

test("the footer credits Chris Griffin on every screen (#127)", () => {
  vi.stubGlobal("fetch", fakeNwsFetch())
  render(<App introMs={0} />)
  expect(screen.getByRole("link", { name: "Chris Griffin" })).toHaveAttribute(
    "href",
    "https://chrisgriffin.io",
  )
})

test("the CRT effect is on until turned off in Settings, and stays off on the next visit (#118)", async () => {
  const { userEvent } = await import("@testing-library/user-event")
  const user = userEvent.setup()
  vi.stubGlobal("fetch", fakeNwsFetch())
  const { unmount } = render(<App introMs={0} />)
  expect(screen.getByTestId("crt")).toBeInTheDocument()
  await user.click(screen.getByRole("button", { name: "Settings" }))
  await user.click(screen.getByRole("radio", { name: "Off" }))
  expect(screen.queryByTestId("crt")).toBeNull()
  unmount()
  render(<App introMs={0} />)
  expect(screen.queryByTestId("crt")).toBeNull()
})

test("the music starts with the page, its Play/Pause beside Settings (#125)", () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, "play")
  vi.stubGlobal("fetch", fakeNwsFetch())
  render(<App introMs={0} />)
  const audio = play.mock.contexts.filter(
    element => element instanceof HTMLAudioElement,
  )
  expect(audio).toHaveLength(1)
  expect(audio[0].src).toMatch(/01-entering-the-dream-world.*\.mp3$/)
  const corner = screen.getByRole("complementary", { name: "Settings" })
  expect(
    within(corner).getByRole("button", { name: /^(Play|Pause) music$/ }),
  ).toBeInTheDocument()
  play.mockRestore()
})

test("Fullscreen sits between Play/Pause and Settings (#150)", () => {
  Object.defineProperty(document, "fullscreenEnabled", {
    configurable: true,
    get: () => true,
  })
  try {
    vi.stubGlobal("fetch", fakeNwsFetch())
    render(<App introMs={0} />)
    const corner = screen.getByRole("complementary", { name: "Settings" })
    const names = within(corner)
      .getAllByRole("button")
      .map(button => button.getAttribute("aria-label"))
    expect(names).toEqual([
      expect.stringMatching(/^(Play|Pause) music$/),
      "Fullscreen",
      "Settings",
    ])
  } finally {
    Reflect.deleteProperty(document, "fullscreenEnabled")
  }
})

test("a place chosen in the picker loads there and is kept for the next visit (#47)", async () => {
  const { userEvent } = await import("@testing-library/user-event")
  const user = userEvent.setup()
  vi.stubGlobal(
    "fetch",
    vi.fn((input: RequestInfo | URL, init?: RequestInit) =>
      String(input).includes("geocoding-api")
        ? Promise.resolve(
            new Response(
              JSON.stringify({
                results: [
                  {
                    name: "Portland",
                    admin1: "Oregon",
                    latitude: 45.52,
                    longitude: -122.68,
                  },
                ],
              }),
            ),
          )
        : fakeNwsFetch()(input, init),
    ),
  )
  render(<App introMs={0} />)
  await choosePortland(user)
  await vi.waitFor(() => {
    expect(fetch).toHaveBeenCalledWith(
      "https://api.weather.gov/points/45.5200,-122.6800",
      expect.anything(),
    )
  })
  expect(JSON.parse(localStorage.getItem("weather-star:place")!)).toMatchObject(
    { name: "Portland, Oregon" },
  )
})

test("blocked site data still shows the screens (#48)", async () => {
  vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
    throw new DOMException("The operation is insecure.", "SecurityError")
  })
  render(<App introMs={0} />)
  expect(await screen.findByText("54°")).toBeInTheDocument()
  expect(heading()).toBe("Current Conditions")
})

test("a failed fetch says so on the panel", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(fakeNwsFetch({ point: new Response("{}", { status: 500 }) })),
  )
  render(<App introMs={0} />)
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Conditions unavailable",
  )
})

test("has no accessibility violations once the conditions load", async () => {
  const { container } = render(<App introMs={0} />)
  await screen.findByText("54°")
  await expectNoViolations(container)
})

test("the title card holds its time even when the data is quick (#50)", async () => {
  render(<App introMs={300} />)
  await vi.waitFor(() => expect(fetch).toHaveBeenCalled())
  await new Promise(resolve => setTimeout(resolve, 100))
  expect(heading()).toBe("Local Forecast")
  expect(
    await screen.findByText("54°", {}, { timeout: 2000 }),
  ).toBeInTheDocument()
  expect(heading()).toBe("Current Conditions")
})

test("a new place puts the title card up while it loads (#50)", async () => {
  const { userEvent } = await import("@testing-library/user-event")
  const user = userEvent.setup()
  const { held, release } = hold()
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes("geocoding-api"))
        return new Response(
          JSON.stringify({
            results: [
              {
                name: "Portland",
                admin1: "Oregon",
                latitude: 45.52,
                longitude: -122.68,
              },
            ],
          }),
        )
      if (url.includes("45.5200")) await held
      return fakeNwsFetch()(input, init)
    }),
  )
  render(<App introMs={0} />)
  await screen.findByText("54°")
  await choosePortland(user)
  expect(heading()).toBe("Local Forecast")
  expect(screen.getByRole("status")).toHaveTextContent("Getting the weather…")
  release()
  await vi.waitFor(() => expect(heading()).toBe("Current Conditions"))
})

test("Settings switches every screen to metric and the clock to 24 hours, and keeps both (#94)", async () => {
  const { userEvent } = await import("@testing-library/user-event")
  const user = userEvent.setup()
  const { unmount } = render(<App introMs={0} />)
  expect(await screen.findByText("54°")).toBeInTheDocument()
  expect(document.querySelector("time")).toHaveTextContent(/[AP]M/)

  await user.click(screen.getByRole("button", { name: "Settings" }))
  await user.click(screen.getByRole("radio", { name: "Metric (°C, km/h)" }))
  await user.click(screen.getByRole("radio", { name: "24-hour" }))
  // 54°F is 12°C.
  expect(await screen.findByText("12°")).toBeInTheDocument()
  expect(screen.queryByText("54°")).toBeNull()
  expect(document.querySelector("time")).not.toHaveTextContent(/[AP]M/)
  await vi.waitFor(() =>
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/forecast\?units=si$/),
      expect.anything(),
    ),
  )

  unmount()
  render(<App introMs={0} />)
  expect(await screen.findByText("12°")).toBeInTheDocument()
  expect(document.querySelector("time")).not.toHaveTextContent(/[AP]M/)
})

test("switching units keeps the page on screen and the forecast, even when the metric forecast fails (#94)", async () => {
  const { userEvent } = await import("@testing-library/user-event")
  const user = userEvent.setup()
  const nws = fakeNwsFetch({})
  vi.stubGlobal(
    "fetch",
    vi.fn((input: RequestInfo | URL, init?: RequestInit) =>
      String(input).endsWith("?units=si")
        ? Promise.resolve(new Response("down", { status: 503 }))
        : nws(input, init),
    ),
  )
  render(<App introMs={0} />)
  await screen.findByText("54°")
  // On the last Travel Forecast page, the end of the cycle.
  await vi.waitFor(() => {
    step()
    expect(heading()).toMatch(/^Travel Forecast For /)
  })

  await user.click(screen.getByRole("button", { name: "Settings" }))
  await user.click(screen.getByRole("radio", { name: "Metric (°C, km/h)" }))
  await vi.waitFor(() =>
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/forecast\?units=si$/),
      expect.anything(),
    ),
  )
  await act(() => new Promise(resolve => setTimeout(resolve, 20)))
  // The imperial forecast stands in: the page holds, and Local Forecast
  // still has its words, never "loading" or "unavailable".
  expect(heading()).toMatch(/^Travel Forecast For /)
  await user.keyboard("{Escape}")
  for (let i = 0; i < 12 && heading() !== "Local Forecast"; i++) step()
  expect(heading()).toBe("Local Forecast")
  expect(screen.getByText(/^TODAY\.\.\./)).toBeInTheDocument()
  expect(screen.queryByText("Forecast unavailable")).toBeNull()
})

test("the logo sets VAPOR, WEATHER and 9000 in the era's cable-logo style, the same on every screen (#96, #98, #106, #108, #116)", async () => {
  const { readFileSync } = await import("node:fs")
  render(<App introMs={60_000} />)
  const logo = screen.getByText("Weather").parentElement!
  expect([...logo.children].map(part => part.textContent!.trim())).toEqual([
    "Vapor",
    "Weather",
    "9000",
  ])
  expect(logo).toHaveClass("logo")
  // One logo, box and text, drawn in em: each slot only places and sizes it.
  const css = readFileSync("app/logo.module.css", "utf8")
  const rule = css.match(/\.logo\s*{[^}]*}/)![0]
  for (const part of [
    "font-family: var(--ws-font-family-logo)",
    "font-weight: var(--ws-font-weight-black)",
    "text-transform: uppercase",
    "border: var(--ws-border-width-logo-ring) solid var(--ws-color-broadcast-logo-edge)",
    "border-radius: var(--ws-radius-logo)",
    "outline: var(--ws-border-width-logo-rim) solid var(--ws-color-broadcast-logo)",
    "box-shadow: 0.1em 0.1em 0 var(--ws-border-width-logo-rim)",
    // Dark at the top, lighter at the foot (#116).
    "background: linear-gradient( to bottom, var(--ws-color-broadcast-logo-top), var(--ws-color-broadcast-logo-bottom) )",
  ])
    expect(rule.replace(/\s+/g, " ")).toContain(part)
  expect(rule).not.toMatch(/\d+px/)
  // The ring, rim and corner are em tokens, so they scale with the slot.
  const tokens = readFileSync("tokens/css/tokens.css", "utf8")
  for (const [name, value] of [
    ["border-width-logo-ring", "0.15em"],
    ["border-width-logo-rim", "0.08em"],
    ["radius-logo", "0.55em"],
  ])
    expect(tokens).toContain(`--ws-${name}: ${value};`)
  // Until Roboto Condensed loads, the name falls to a condensed face, never
  // a normal-width one that would run WEATHER into the ring.
  expect(tokens).toMatch(
    /--ws-font-family-logo: "Roboto Condensed", "Arial Narrow", sans-serif;/,
  )
  // Both slots are 5.2 by 4.1 em at their own font size, so the logo keeps
  // its proportions on every screen.
  const px = (name: string) =>
    Number(
      readFileSync("tokens/css/tokens.css", "utf8").match(
        new RegExp(`--ws-font-size-${name}: (\\d+)px`),
      )![1],
    )
  for (const [file, size] of [
    ["components/broadcast-frame/broadcast-frame.module.css", "xl"],
    ["app/screens/title-card.module.css", "3xl"],
  ]) {
    const slot = readFileSync(file, "utf8").match(/\n\.logo\s*{[^}]*}/)![0]
    expect(slot).toContain(`font-size: var(--ws-font-size-${size})`)
    expect(slot).not.toMatch(/border|background|font-family/)
    const width = Number(slot.match(/width: (\d+)px/)![1])
    const height = Number(slot.match(/height: (\d+)px/)![1])
    expect(width / px(size)).toBeCloseTo(5.2, 1)
    expect(height / px(size)).toBeCloseTo(4.1, 1)
  }
  for (const page of ["index.html", ".storybook/preview-head.html"]) {
    expect(readFileSync(page, "utf8")).toContain(
      "family=Roboto+Condensed:wght@900",
    )
  }
  expect(document.body).not.toHaveTextContent(/Your\s*Logo/i)
})
