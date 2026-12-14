/**
 * Reads the parts of a raw METAR the app needs, for when the weather
 * service's decoded observation leaves them out: it often does, while the
 * raw report it decoded still carries them (#82).
 */
import type { Condition } from "../../components/condition-icon"
import type { Quantity } from "./units"

export interface MetarReading {
  /** °C */
  temperature: number | null
  /** °C */
  dewpoint: number | null
  /** In the service's own shape, bases in meters. */
  cloudLayers: { amount: string; base: Quantity }[]
  /** The weather now, when the report names any. */
  weather: Condition | null
}

const FEET_TO_M = 0.3048

/** Present-weather codes, most severe first. */
const WEATHER: [RegExp, Condition][] = [
  [/TS/, "thunderstorm"],
  [/SN|SG|PL|GS|IC/, "snow"],
  [/RA|DZ|UP/, "rain"],
  [/FG|FU|HZ|DU|SA|VA/, "fog"],
]

/** "M05" is -5. */
const degrees = (group: string) =>
  group.startsWith("M") ? -Number(group.slice(1)) : Number(group)

/** "1161" is -16.1: a sign digit, then tenths. */
const tenths = (sign: string, digits: string) =>
  ((sign === "1" ? -1 : 1) * Number(digits)) / 10

export function parseMetar(raw: string): MetarReading {
  const [body = "", remarks = ""] = raw.split(/\sRMK\s/)
  const groups = body.split(/\s+/).filter(Boolean)

  let temperature: number | null = null
  let dewpoint: number | null = null
  const precise = remarks.match(/(?:^|\s)T([01])(\d{3})([01])(\d{3})(?=\s|$)/)
  if (precise) {
    temperature = tenths(precise[1], precise[2])
    dewpoint = tenths(precise[3], precise[4])
  } else {
    const whole = groups
      .map(g => g.match(/^(M?\d{2})\/(M?\d{2})?$/))
      .find(Boolean)
    if (whole) {
      temperature = degrees(whole[1])
      dewpoint = whole[2] ? degrees(whole[2]) : null
    }
  }

  const cloudLayers = groups.flatMap((g): MetarReading["cloudLayers"] => {
    if (g === "CLR" || g === "SKC")
      return [{ amount: g, base: { unitCode: "wmoUnit:m", value: null } }]
    const layer = g.match(/^(FEW|SCT|BKN|OVC|VV)(\d{3})/)
    if (!layer) return []
    const meters = Math.round(Number(layer[2]) * 100 * FEET_TO_M * 100) / 100
    return [
      { amount: layer[1], base: { unitCode: "wmoUnit:m", value: meters } },
    ]
  })

  // A present-weather group: an intensity, a descriptor, then phenomena,
  // "-TSRA", "+SN", "FZDZ", "BR". Only the body counts; the remarks'
  // "RAE2157" is rain that has ended. A vicinity group ("VCFG", "VCSH",
  // "VCBLSN") is weather 5-10 miles off, not the sky at the station, so only
  // VCTS counts: thunder heard nearby is a thunderstorm here.
  const present = groups.filter(g =>
    /^(?:[-+]?(?:TS|(?:MI|PR|BC|DR|BL|SH|TS|FZ)?(?:DZ|RA|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|VA|DU|SA|HZ|PO|SQ|FC|SS|DS)+)|VCTS)$/.test(
      g,
    ),
  )
  const ranks = present.flatMap(g => {
    const rank = WEATHER.findIndex(([pattern]) => pattern.test(g))
    return rank < 0 ? [] : [rank]
  })
  const weather = ranks.length ? WEATHER[Math.min(...ranks)][1] : null

  return { temperature, dewpoint, cloudLayers, weather }
}
