import { useCallback, useEffect, useRef, useState } from "react"

import {
  DEFAULT_LOCATION,
  type Location,
  locationFromBrowser,
  locationFromQuery,
  type Place,
  savedPlace,
  savePlace,
} from "./location"

type LocationSource = "address" | "saved" | "browser" | "default"

export interface LocationState {
  location: Location
  source: LocationSource
  /** Keeps `place` for the next visit and shows it now. */
  choose: (place: Place) => void
  /**
   * Forgets the chosen place and asks the browser; false if it would not say.
   * A place chosen while the browser was still deciding stands over its answer.
   */
  askBrowser: () => Promise<boolean>
}

function initial(search: string, storage: Storage | undefined) {
  const fromAddress = locationFromQuery(search)
  if (fromAddress)
    return { location: fromAddress, source: "address" as LocationSource }
  const saved = savedPlace(storage)
  if (saved) return { location: saved, source: "saved" as LocationSource }
  return { location: DEFAULT_LOCATION, source: "default" as LocationSource }
}

/**
 * The place the screens are for. The address's `lat`/`lon` wins, then the
 * place the viewer saved; with neither, the default shows at once and the
 * browser's position replaces it whenever the browser answers, however late.
 */
export function useLocation(
  search: string,
  storage: Storage | undefined,
  geolocation: Geolocation | undefined,
): LocationState {
  const [state, setState] = useState(() => initial(search, storage))
  /** Counts the viewer's choices, so a browser answer can tell it came late. */
  const choices = useRef(0)

  useEffect(() => {
    if (state.source !== "default" || !geolocation) return
    let cancelled = false
    geolocation.getCurrentPosition(
      ({ coords }) => {
        if (cancelled) return
        setState(current =>
          current.source === "default"
            ? {
                location: {
                  latitude: coords.latitude,
                  longitude: coords.longitude,
                },
                source: "browser",
              }
            : current,
        )
      },
      () => {
        // Refused or unavailable: the default stays, and the picker is there.
      },
      { maximumAge: 30 * 60 * 1000 },
    )
    return () => {
      cancelled = true
    }
    // Asked once, on the first render that has no other place: a later
    // choice changes the source but never asks again.
  }, [geolocation]) // ponytail: state.source read once on purpose

  const choose = useCallback(
    (place: Place) => {
      choices.current += 1
      savePlace(storage, place)
      setState({ location: place, source: "saved" })
    },
    [storage],
  )

  const askBrowser = useCallback(async () => {
    const asked = choices.current
    const location = await locationFromBrowser(geolocation)
    // The viewer chose a place while the browser decided: that choice stands.
    if (choices.current !== asked) return true
    if (!location) return false
    savePlace(storage, null)
    setState({ location, source: "browser" })
    return true
  }, [geolocation, storage])

  return { location: state.location, source: state.source, choose, askBrowser }
}
