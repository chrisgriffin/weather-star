import type { Units } from "../settings"

/**
 * The screens' values in the viewer's units. The loaders return US units (°F,
 * mph, inHg, miles, feet), so metric is converted here, at the last step.
 */

/** Whole degrees: Fahrenheit as loaded, or Celsius. */
export const temperature = (fahrenheit: number, units: Units) =>
  units === "metric" ? Math.round(((fahrenheit - 32) * 5) / 9) : fahrenheit

/** Whole miles or kilometers an hour. */
export const speed = (mph: number, units: Units) =>
  units === "metric" ? Math.round(mph * 1.609344) : mph

/** "MPH" or "KM/H", as the bar spells it. */
export const speedUnit = (units: Units) => (units === "metric" ? "KM/H" : "MPH")

/** Inches of mercury to two places, or whole hectopascals. */
export const pressure = (inHg: number, units: Units) =>
  units === "metric" ? String(Math.round(inHg * 33.8639)) : inHg.toFixed(2)

/** "10 mi." or "16 km"; under a kilometer, to a tenth. */
export function distance(miles: number, units: Units) {
  if (units !== "metric") return `${miles} mi.`
  const km = miles * 1.609344
  return `${km < 1 ? Math.round(km * 10) / 10 : Math.round(km)} km`
}

/** "1,200 ft." or "370 m", to the nearest ten meters. */
export const height = (feet: number, units: Units) =>
  units === "metric"
    ? `${(Math.round((feet * 0.3048) / 10) * 10).toLocaleString("en-US")} m`
    : `${feet.toLocaleString("en-US")} ft.`
