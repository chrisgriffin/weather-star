import { useCallback, useState } from "react"

/** The viewer's choices, from the Settings panel. */
export interface Settings {
  /** Imperial (°F, mph, inHg, miles, feet) or metric (°C, km/h, hPa, km, m). */
  units: "imperial" | "metric"
  /** A 12-hour clock with AM and PM, or a 24-hour one. */
  clock: "12" | "24"
  /** The CRT television effect over the picture, on or off. */
  crt: "on" | "off"
}

export type Units = Settings["units"]

export const DEFAULT_SETTINGS: Settings = {
  units: "imperial",
  clock: "12",
  crt: "on",
}

const SAVED_KEY = "weather-star:settings"

const UNITS: readonly Units[] = ["imperial", "metric"]
const CLOCKS: readonly Settings["clock"][] = ["12", "24"]
const CRTS: readonly Settings["crt"][] = ["on", "off"]

/** The choices kept from an earlier visit; a missing or junk one is the default. */
export function savedSettings(storage: Storage | undefined): Settings {
  try {
    const value: unknown = JSON.parse(storage?.getItem(SAVED_KEY) ?? "null")
    const saved = (value ?? {}) as Partial<Record<keyof Settings, unknown>>
    return {
      units: UNITS.includes(saved.units as Units)
        ? (saved.units as Units)
        : DEFAULT_SETTINGS.units,
      clock: CLOCKS.includes(saved.clock as Settings["clock"])
        ? (saved.clock as Settings["clock"])
        : DEFAULT_SETTINGS.clock,
      crt: CRTS.includes(saved.crt as Settings["crt"])
        ? (saved.crt as Settings["crt"])
        : DEFAULT_SETTINGS.crt,
    }
  } catch {
    // Storage that is blocked or holding junk is the same as none.
    return DEFAULT_SETTINGS
  }
}

/** Keeps the choices for the next visit. */
export function saveSettings(storage: Storage | undefined, settings: Settings) {
  try {
    storage?.setItem(SAVED_KEY, JSON.stringify(settings))
  } catch {
    // A browser that refuses storage still uses the choices this visit.
  }
}

/** The viewer's choices, read once from storage and saved on every change. */
export function useSettings(storage: Storage | undefined) {
  const [settings, setSettings] = useState(() => savedSettings(storage))
  const change = useCallback(
    (next: Partial<Settings>) =>
      setSettings(previous => {
        const changed = { ...previous, ...next }
        saveSettings(storage, changed)
        return changed
      }),
    [storage],
  )
  return [settings, change] as const
}
