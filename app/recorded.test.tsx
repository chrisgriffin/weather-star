import { act, render, screen, within } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"

import { CONDITION_LABELS } from "../components/condition-icon"
import { App } from "./app"
import { loadRadarCities } from "./radar/cities"
import { loadCurrentConditions } from "./weather/nws"
import atlanta from "./weather/recorded/atlanta.json"
import honolulu from "./weather/recorded/honolulu.json"
import losAngeles from "./weather/recorded/los-angeles.json"
import palmSprings from "./weather/recorded/palm-springs.json"
import { type Recording, replayFetch } from "./weather/recorded/replay"

// The weather service's real responses, recorded by `npm run record:nws`:
// every field it sends, not a hand-cut copy (#86).
const RECORDINGS = [atlanta, losAngeles, palmSprings, honolulu].map(
  r => r as Recording,
)

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  window.history.replaceState({}, "", "/")
  localStorage.clear()
})

const known = (sky: { condition: unknown } | null) =>
  sky === null || Object.hasOwn(CONDITION_LABELS, String(sky.condition))

test.each(RECORDINGS.map(r => [r.place, r] as const))(
  "every sky loaded for %s is a known condition or none (#86)",
  async (_, recording) => {
    const fetchImpl = replayFetch(recording)
    const conditions = await loadCurrentConditions(
      recording.location,
      fetchImpl,
    )
    expect(conditions.temperature).not.toBeNull()
    expect(known(conditions.sky)).toBe(true)
    const cities = await loadRadarCities(recording.location, fetchImpl)
    expect(cities.length).toBeGreaterThan(0)
    for (const city of cities) expect(known(city.sky)).toBe(true)
  },
)

test.each(RECORDINGS.map(r => [r.place, r] as const))(
  "%s runs the whole cycle, every page headed, nothing logged as an error (#86)",
  async (_, recording) => {
    const errors = vi.spyOn(console, "error")
    const fetchImpl = vi.fn(replayFetch(recording))
    vi.stubGlobal("fetch", fetchImpl)
    const { latitude, longitude } = recording.location
    window.history.replaceState({}, "", `/?lat=${latitude}&lon=${longitude}`)
    render(<App introMs={0} dev />)
    // Every response recorded has been asked for: the conditions, the
    // forecast, the radar's cities and the travel cities have all loaded.
    const recorded = Object.keys(recording.responses)
    await vi.waitFor(
      () => {
        const asked = new Set(fetchImpl.mock.calls.map(([url]) => String(url)))
        expect(recorded.filter(url => !asked.has(url))).toEqual([])
      },
      { timeout: 5000 },
    )
    const controls = await screen.findByRole("complementary", {
      name: "Dev controls",
    })
    const count = Number(
      within(controls)
        .getByText(/^\d+\/\d+ /)
        .textContent!.split(/[/ ]/)[1],
    )
    const headings: string[] = []
    for (let i = 0; i < count; i++) {
      const heading = screen.getByRole("heading", { level: 1 }).textContent
      expect(heading).toBeTruthy()
      headings.push(heading!)
      act(() => {
        window.dispatchEvent(
          new KeyboardEvent("keydown", { key: "ArrowRight" }),
        )
      })
    }
    expect(headings[0]).toBe("Current Conditions")
    expect(headings).toContain("Local Radar")
    expect(headings.some(h => h.startsWith("Travel Forecast"))).toBe(true)
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Current Conditions",
    )
    expect(errors).not.toHaveBeenCalled()
  },
)
