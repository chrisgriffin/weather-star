import { type FormEvent, useId, useState } from "react"

import styles from "./location-picker.module.css"
import { type Place, searchPlaces } from "./weather/location"

type Results =
  | { status: "idle" }
  | { status: "searching" }
  | { status: "done"; places: Place[] }
  | { status: "error"; message: string }

export interface LocationPickerProps {
  /** Called with the place the viewer picks from the matches. */
  onChoose: (place: Place) => void
  /** Called when the viewer asks for the browser's position. */
  onLocateMe: () => void
  /** Finds the places matching a city or ZIP; the app uses Open-Meteo's geocoder. */
  search?: (query: string) => Promise<Place[]>
}

/**
 * "Change location" opens a search for a city or ZIP whose matches the viewer
 * picks from; "Use my location" asks the browser. It sits outside the
 * broadcast screen, so it never covers it.
 */
export function LocationPicker({
  onChoose,
  onLocateMe,
  search = searchPlaces,
}: LocationPickerProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<Results>({ status: "idle" })
  const formId = useId()

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!query.trim()) return
    setResults({ status: "searching" })
    search(query).then(
      places => setResults({ status: "done", places }),
      (error: unknown) =>
        setResults({
          status: "error",
          message: error instanceof Error ? error.message : String(error),
        }),
    )
  }

  const pick = (place: Place) => {
    onChoose(place)
    setOpen(false)
    setQuery("")
    setResults({ status: "idle" })
  }

  return (
    <aside className={styles.picker} aria-label="Location">
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          aria-expanded={open}
          aria-controls={formId}
          onClick={() => setOpen(o => !o)}
        >
          Change location
        </button>
        <button type="button" className={styles.button} onClick={onLocateMe}>
          Use my location
        </button>
      </div>
      {open && (
        <form
          id={formId}
          className={styles.form}
          role="search"
          onSubmit={onSubmit}
        >
          <label className={styles.label}>
            City or ZIP
            <input
              className={styles.input}
              value={query}
              onChange={e => setQuery(e.target.value)}
              autoComplete="postal-code"
              autoFocus
            />
          </label>
          <button type="submit" className={styles.button}>
            Search
          </button>
          <div aria-live="polite">
            {results.status === "searching" && <p>Searching…</p>}
            {results.status === "error" && (
              <p role="alert">Search failed: {results.message}</p>
            )}
            {results.status === "done" &&
              (results.places.length ? (
                <ul className={styles.matches} aria-label="Matching places">
                  {results.places.map(place => (
                    <li key={`${place.latitude},${place.longitude}`}>
                      <button
                        type="button"
                        className={styles.match}
                        onClick={() => pick(place)}
                      >
                        {place.name}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No US place matches “{query.trim()}”.</p>
              ))}
          </div>
        </form>
      )}
    </aside>
  )
}
