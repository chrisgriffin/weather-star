import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react"

import { Button } from "../components/button"
import type { Settings } from "./settings"
import styles from "./settings-panel.module.css"
import { type Place, searchPlaces } from "./weather/location"

export interface SettingsPanelProps {
  /** The viewer's choices, as the panel shows them. */
  settings: Settings
  /** Called with a changed choice; the caller keeps and saves it. */
  onChange: (next: Partial<Settings>) => void
  /** Called with the place the viewer picks; the caller keeps it. */
  onChoose: (place: Place) => void
  /** Asks the browser for its position; resolves false if it would not say. */
  onAskBrowser: () => Promise<boolean>
  /** Searches for places; the geocoder by default, a fake in tests. */
  search?: (query: string) => Promise<Place[]>
  /** Shown beside the opener, and fading with it: the music's Play/Pause. */
  beside?: ReactNode
}

const UNIT_CHOICES: [Settings["units"], string][] = [
  ["imperial", "Imperial (°F, mph)"],
  ["metric", "Metric (°C, km/h)"],
]

const CLOCK_CHOICES: [Settings["clock"], string][] = [
  ["12", "12-hour"],
  ["24", "24-hour"],
]

const CRT_CHOICES: [Settings["crt"], string][] = [
  ["on", "On"],
  ["off", "Off"],
]

/** One labeled group of radio buttons, for one choice. */
function Choice<T extends string>({
  legend,
  name,
  value,
  choices,
  onPick,
}: {
  legend: string
  name: string
  value: T
  choices: [T, string][]
  onPick: (value: T) => void
}) {
  return (
    <fieldset className={styles.choice}>
      <legend>{legend}</legend>
      {choices.map(([option, label]) => (
        <label key={option} className={styles.option}>
          <input
            type="radio"
            name={name}
            value={option}
            checked={value === option}
            onChange={() => onPick(option)}
          />
          {label}
        </label>
      ))}
    </fieldset>
  )
}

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

/**
 * The Settings control in the window's corner: units, the clock, and the
 * place the screens are for (a city or ZIP to search, the US places that
 * match, and the browser's own position).
 */
export function SettingsPanel({
  settings,
  onChange,
  onChoose,
  onAskBrowser,
  search = searchPlaces,
  beside,
}: SettingsPanelProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [places, setPlaces] = useState<Place[]>([])
  const [note, setNote] = useState("")
  const inputId = useId()
  const name = useId()
  const dialog = useRef<HTMLDivElement>(null)
  const wasOpen = useRef(false)
  const opener = useRef<HTMLDivElement>(null)
  const awake = useAwake(IDLE_MS)

  // Focus moves into the panel, on the chosen units, when it opens and back to the Settings button after,
  // never to what sits beside it.
  useEffect(() => {
    if (open)
      dialog.current?.querySelector<HTMLInputElement>("input:checked")?.focus()
    else if (wasOpen.current)
      opener.current
        ?.querySelector<HTMLButtonElement>("[data-settings-opener]")
        ?.focus()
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
        {beside}
        <Button
          data-settings-opener=""
          size="sm"
          variant="outline"
          onClick={() => setOpen(true)}
        >
          Settings
        </Button>
      </div>
    )

  return (
    <div
      className={styles.panel}
      role="dialog"
      aria-label="Settings"
      ref={dialog}
      onKeyDown={event => {
        if (event.key === "Escape") close()
      }}
    >
      <Choice
        legend="Units"
        name={`${name}-units`}
        value={settings.units}
        choices={UNIT_CHOICES}
        onPick={units => onChange({ units })}
      />
      <Choice
        legend="Clock"
        name={`${name}-clock`}
        value={settings.clock}
        choices={CLOCK_CHOICES}
        onPick={clock => onChange({ clock })}
      />
      <Choice
        legend="CRT effect"
        name={`${name}-crt`}
        value={settings.crt}
        choices={CRT_CHOICES}
        onPick={crt => onChange({ crt })}
      />
      <form className={styles.search} onSubmit={submit} aria-label="Location">
        <label htmlFor={inputId}>City or ZIP</label>
        <input
          id={inputId}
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
      <p className={styles.credit}>
        Music:{" "}
        <a href="https://purrplecat.itch.io" target="_blank" rel="noreferrer">
          Purrple Cat
        </a>
        ,{" "}
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noreferrer"
        >
          CC BY 4.0
        </a>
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
