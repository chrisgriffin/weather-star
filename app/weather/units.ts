/**
 * Unit conversions for the National Weather Service's observations, which
 * arrive in SI units tagged with a WMO unit code. Every function passes a
 * missing value (`null`) through, since a station often omits a reading.
 */

/** A value as api.weather.gov reports it: `{ unitCode: "wmoUnit:degC", value: 21.1 }`. */
export interface Quantity {
  unitCode?: string
  value: number | null
}

const COMPASS = [
  "N",
  "NNE",
  "NE",
  "ENE",
  "E",
  "ESE",
  "SE",
  "SSE",
  "S",
  "SSW",
  "SW",
  "WSW",
  "W",
  "WNW",
  "NW",
  "NNW",
] as const

const unit = (q: Quantity | null | undefined) =>
  q?.unitCode?.replace(/^wmoUnit:/, "")

const present = (
  q: Quantity | null | undefined,
): q is Quantity & { value: number } =>
  typeof q?.value === "number" && Number.isFinite(q.value)

/** Degrees Fahrenheit, rounded to a whole degree. */
export function toFahrenheit(q: Quantity | null | undefined): number | null {
  if (!present(q)) return null
  return Math.round(unit(q) === "degF" ? q.value : (q.value * 9) / 5 + 32)
}

/** Miles per hour, rounded to a whole mile. */
export function toMph(q: Quantity | null | undefined): number | null {
  if (!present(q)) return null
  const perUnit: Record<string, number> = {
    "km_h-1": 0.621371,
    "m_s-1": 2.236936,
    "mi_h-1": 1,
    kt: 1.150779,
  }
  return Math.round(q.value * (perUnit[unit(q) ?? "km_h-1"] ?? 0.621371))
}

/** Inches of mercury, to two decimals. */
export function toInchesOfMercury(
  q: Quantity | null | undefined,
): number | null {
  if (!present(q)) return null
  return Math.round((q.value / 3386.389) * 100) / 100
}

/** Statute miles, rounded to a whole mile (a quarter mile below one). */
export function toMiles(q: Quantity | null | undefined): number | null {
  if (!present(q)) return null
  const miles = q.value / 1609.344
  return miles < 1 ? Math.round(miles * 4) / 4 : Math.round(miles)
}

/** Feet, rounded to the nearest hundred, as a ceiling is reported. */
export function toFeet(q: Quantity | null | undefined): number | null {
  if (!present(q)) return null
  return Math.round(q.value / 0.3048 / 100) * 100
}

/** A whole-number percentage. */
export function toPercent(q: Quantity | null | undefined): number | null {
  return present(q) ? Math.round(q.value) : null
}

/** A bearing in degrees as one of the sixteen compass points ("WNW"). */
export function toCompass(q: Quantity | null | undefined): string | null {
  if (!present(q)) return null
  const index = Math.round((((q.value % 360) + 360) % 360) / 22.5) % 16
  return COMPASS[index]
}
