import { type FormEvent, useEffect, useId, useRef, useState } from "react"

import { Button } from "../components/button"
import styles from "./location-picker.module.css"
import { type Place, searchPlaces } from "./weather/location"

export interface LocationPickerProps {
  /** Called with the place the viewer picks; the caller keeps it. */
  onChoose: (place: Place) => void
  /** Asks the browser for its position; resolves false if it would not say. */
  onAskBrowser: () => Promise<boolean>
  /** Searches for places; the geocoder by default, a fake in tests. */
  search?: (query: string) => Promise<Place[]>
}

/**
 * The control that sets the place the screens are for: a city or ZIP to
 * search, the US places that match, and the browser's own position.
 */
/** How long the opener stays after the pointer or a key last moved. */
export const IDLE_MS = 3000

/**
 * False once the viewer has left the pointer and keys alone for `idleMs`, so
 * the opener can step out of the picture; any move brings it back.
 */
function useAwake(idleMs: number) {
  const [awake, setAwake] = useState(true)
  useEffect(() => {
    let timer = setTimeout(() => setAwake(false), idleMs)
    const wake = () => {
      setAwake(true)
      clearTimeout(timer)
      timer = setTimeout(() => setAwake(false), idleMs)
    }
    const events = ["pointermove", "pointerdown", "keydown"] as const
    events.forEach(type => window.addEventListener(type, wake))
    return () => {
      clearTimeout(timer)
      events.forEach(type => window.removeEventListener(type, wake))
    }
  }, [idleMs])
  return awake
}

export function LocationPicker({
  onChoose,
  onAskBrowser,
  search = searchPlaces,
}: LocationPickerProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [places, setPlaces] = useState<Place[]>([])
  const [note, setNote] = useState("")
  const inputId = useId()
  const input = useRef<HTMLInputElement>(null)
  const wasOpen = useRef(false)
  const opener = useRef<HTMLDivElement>(null)
  const awake = useAwake(IDLE_MS)

  // Focus moves into the picker when it opens and back to its opener after.
  useEffect(() => {
    if (open) input.current?.focus()
    else if (wasOpen.current) opener.current?.querySelector("button")?.focus()
    wasOpen.current = open
  }, [open])

  const close = () => {
    setOpen(false)
    setPlaces([])
    setNote("")
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setNote("Searching…")
    try {
      const found = await search(query)
      setPlaces(found)
      setNote(found.length ? "" : "No US place matches that.")
    } catch (error) {
      setPlaces([])
      setNote(error instanceof Error ? error.message : String(error))
    }
  }

  const choose = (place: Place) => {
    onChoose(place)
    close()
  }

  const askBrowser = async () => {
    setNote("Asking your browser…")
    if (await onAskBrowser()) close()
    else setNote("Your browser did not share a location.")
  }

  if (!open)
    return (
      <div
        className={styles.opener}
        data-idle={awake ? undefined : ""}
        ref={opener}
      >
        <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
          Change location
        </Button>
      </div>
    )

  return (
    <div
      className={styles.picker}
      role="dialog"
      aria-label="Change location"
      onKeyDown={event => {
        if (event.key === "Escape") close()
      }}
    >
      <form className={styles.search} onSubmit={submit}>
        <label htmlFor={inputId}>City or ZIP</label>
        <input
          id={inputId}
          ref={input}
          className={styles.input}
          value={query}
          onChange={event => setQuery(event.target.value)}
          autoComplete="postal-code"
        />
        <Button type="submit" size="sm">
          Search
        </Button>
      </form>
      {places.length > 0 && (
        <ul className={styles.places}>
          {places.map(place => (
            <li key={`${place.latitude},${place.longitude}`}>
              <Button
                className={styles.place}
                size="sm"
                variant="outline"
                onClick={() => choose(place)}
              >
                {place.name}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <p className={styles.note} role="status">
        {note}
      </p>
      <div className={styles.actions}>
        <Button size="sm" variant="outline" onClick={() => void askBrowser()}>
          Use my location
        </Button>
        <Button size="sm" variant="outline" onClick={close}>
          Close
        </Button>
      </div>
    </div>
  )
}
