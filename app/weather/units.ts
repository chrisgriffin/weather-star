/**
 * Unit conversions for the National Weather Service's observations, which
 * arrive in SI units tagged with a WMO unit code. Every function passes a
 * missing value (`null`) through, since a station often omits a reading.
 * They convert exactly and never round: the screens round once, in the
 * viewer's units (`display.ts`), so a metric value is never converted from a
 * US value already rounded (#94).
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

/** Degrees Fahrenheit. */
export function toFahrenheit(q: Quantity | null | undefined): number | null {
  if (!present(q)) return null
  return unit(q) === "degF" ? q.value : (q.value * 9) / 5 + 32
}

/** Miles per hour. */
export function toMph(q: Quantity | null | undefined): number | null {
  if (!present(q)) return null
  const perUnit: Record<string, number> = {
    "km_h-1": 0.621371,
    "m_s-1": 2.236936,
    "mi_h-1": 1,
    kt: 1.150779,
  }
  return q.value * (perUnit[unit(q) ?? "km_h-1"] ?? 0.621371)
}

/** Inches of mercury. */
export function toInchesOfMercury(
  q: Quantity | null | undefined,
): number | null {
  if (!present(q)) return null
  return q.value / 3386.389
}

/** Statute miles. */
export function toMiles(q: Quantity | null | undefined): number | null {
  if (!present(q)) return null
  return q.value / 1609.344
}

/** Feet. */
export function toFeet(q: Quantity | null | undefined): number | null {
  if (!present(q)) return null
  return q.value / 0.3048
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
