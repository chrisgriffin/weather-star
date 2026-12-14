/**
 * The weather service's real responses, recorded by `npm run record:nws`
 * and replayed in tests, so a test sees every field the service sends, not
 * a hand-cut copy (#86).
 */
import type { Location } from "../location"

/** One recorded response: the status and the body, as the service sent it. */
export interface Recorded {
  status: number
  body: unknown
}

export interface Recording {
  place: string
  location: Location
  /** When the responses were recorded, ISO. */
  recordedAt: string
  responses: Record<string, Recorded>
}

/** Places whose stations have caught the app out: see each note. */
export const RECORDED_PLACES: (Location & { slug: string; note: string })[] = [
  {
    slug: "atlanta",
    note: "the default place",
    latitude: 33.749,
    longitude: -84.388,
  },
  {
    slug: "los-angeles",
    note: "downtown's station sends no METAR, and posts readings with no temperature (#74, #84)",
    latitude: 34.0522,
    longitude: -118.2437,
  },
  {
    slug: "palm-springs",
    note: "the airport's decoded reading dropped its temperature; the next station reports no sky (#82)",
    latitude: 33.8303,
    longitude: -116.5453,
  },
  {
    slug: "honolulu",
    note: "the nearest stations' decoded readings dropped their cloud layers (#76, #82)",
    latitude: 21.3069,
    longitude: -157.8583,
  },
]

/**
 * A fetch that answers from `recording`, and 404s anything it did not
 * record, as the service would a place it does not cover.
 */
export function replayFetch(recording: Recording): typeof fetch {
  return async input => {
    const hit = recording.responses[String(input)]
    if (!hit) return new Response("not recorded", { status: 404 })
    return new Response(JSON.stringify(hit.body), {
      status: hit.status,
      headers: { "Content-Type": "application/geo+json" },
    })
  }
}
