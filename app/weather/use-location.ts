import { useCallback, useEffect, useRef, useState } from "react"

import {
  DEFAULT_LOCATION,
  type Location,
  type Place,
  locationFromBrowser,
  locationFromQuery,
  savedPlace,
  savePlace,
} from "./location"

/** What the hook reads from the browser; tests pass their own. */
export interface LocationEnv {
  search: string
  storage: Storage | undefined
  geolocation: Geolocation | undefined
}

function browserEnv(): LocationEnv {
  let storage: Storage | undefined
  try {
    storage = window.localStorage
  } catch {
    // Some browsers throw on the getter itself when site data is blocked.
  }
  return {
    search: window.location.search,
    storage,
    geolocation: navigator.geolocation,
  }
}

/** The address's `lat`/`lon`, else the saved place, else the default while the browser is asked. */
function start(env: LocationEnv) {
  const fixed = locationFromQuery(env.search) ?? savedPlace(env.storage)
  return fixed
    ? {
        location: { latitude: fixed.latitude, longitude: fixed.longitude },
        askBrowser: false,
      }
    : { location: DEFAULT_LOCATION, askBrowser: true }
}

export interface LocationControl {
  location: Location
  /** Moves to `place` and keeps it for the next visit. */
  choose: (place: Place) => void
  /** Forgets the saved place and moves to the browser's position when it answers. */
  locateMe: () => void
}

/**
 * Where the screens are for. The browser's answer is taken whenever it comes,
 * however late, unless the viewer chose a place since it was asked.
 */
export function useLocation(env?: LocationEnv): LocationControl {
  const [{ storage, geolocation, initial }] = useState(() => {
    const e = env ?? browserEnv()
    return { ...e, initial: start(e) }
  })
  const [location, setLocation] = useState(initial.location)
  // Each request or choice takes a new number; an answer to an older one is stale.
  const latest = useRef(0)

  const askBrowser = useCallback(() => {
    const asked = ++latest.current
    void locationFromBrowser(geolocation).then(answer => {
      if (answer && asked === latest.current) setLocation(answer)
    })
  }, [geolocation])

  useEffect(() => {
    if (initial.askBrowser) askBrowser()
    return () => {
      latest.current++
    }
  }, [askBrowser, initial.askBrowser])

  const choose = useCallback(
    (place: Place) => {
      latest.current++
      savePlace(storage, place)
      setLocation({ latitude: place.latitude, longitude: place.longitude })
    },
    [storage],
  )

  const locateMe = useCallback(() => {
    savePlace(storage, null)
    askBrowser()
  }, [storage, askBrowser])

  return { location, choose, locateMe }
}
