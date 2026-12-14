// @vitest-environment node
/**
 * Records the weather service's responses for each of `RECORDED_PLACES`,
 * through the app's own loaders, into `<slug>.json` beside this file. It
 * runs only under `npm run record:nws`, never in the gate: it calls the live
 * service.
 */
import { writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { expect, test } from "vitest"

import { loadRadarCities } from "../../radar/cities"
import { loadForecast, loadTravel } from "../forecast"
import { loadCurrentConditions } from "../nws"
import { RECORDED_PLACES, type Recorded, type Recording } from "./replay"

const here = dirname(fileURLToPath(import.meta.url))

/** The service refuses Node's default User-Agent. */
const AGENT = "weather-star test recorder"

/** The most stations a response lists that the app reads (STATIONS_TRIED). */
const STATIONS_KEPT = 5

test.skipIf(!process.env.RECORD_NWS).each(RECORDED_PLACES)(
  "records $slug",
  async ({ slug, latitude, longitude }) => {
    const responses: Record<string, Recorded> = {}
    const recording: typeof fetch = async (input, init) => {
      const url = String(input)
      const response = await fetch(url, {
        ...init,
        headers: {
          ...(init?.headers as Record<string, string>),
          "User-Agent": AGENT,
        },
      })
      const text = await response.clone().text()
      let body: unknown = text
      try {
        body = JSON.parse(text)
      } catch {
        // Kept as text: an error page is a response too.
      }
      // A station list names dozens; the app reads only the nearest few.
      if (url.endsWith("/stations") && body && typeof body === "object") {
        const list = body as { features?: unknown[] }
        list.features = list.features?.slice(0, STATIONS_KEPT)
      }
      responses[url] = { status: response.status, body }
      return response
    }
    const location = { latitude, longitude }
    const [conditions] = await Promise.all([
      loadCurrentConditions(location, recording),
      loadForecast(location, recording),
      loadRadarCities(location, recording),
      loadTravel(undefined, recording),
    ])
    const file: Recording = {
      place: conditions.place,
      location,
      recordedAt: new Date().toISOString(),
      responses,
    }
    writeFileSync(join(here, `${slug}.json`), JSON.stringify(file) + "\n")
    expect(Object.keys(responses).length).toBeGreaterThan(0)
  },
  120_000,
)
