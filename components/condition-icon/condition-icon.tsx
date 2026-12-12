import type { SVGProps } from "react"

import styles from "./condition-icon.module.css"

export type Condition =
  | "clear"
  | "partly-cloudy"
  | "cloudy"
  | "rain"
  | "snow"
  | "thunderstorm"
  | "fog"

export interface ConditionIconProps extends Omit<
  SVGProps<SVGSVGElement>,
  "children"
> {
  /** The sky to draw. */
  condition: Condition
  /** A clear or partly cloudy night draws the moon instead of the sun. */
  night?: boolean
  /** The icon's accessible name; defaults to the condition's own word. */
  label?: string
}

/** The word each condition reads as, by day and by night. */
export const CONDITION_LABELS: Record<Condition, [day: string, night: string]> =
  {
    clear: ["Sunny", "Clear"],
    "partly-cloudy": ["Partly Cloudy", "Partly Cloudy"],
    cloudy: ["Cloudy", "Cloudy"],
    rain: ["Rain", "Rain"],
    snow: ["Snow", "Snow"],
    thunderstorm: ["Thunderstorms", "Thunderstorms"],
    fog: ["Fog", "Fog"],
  }

// Drawn on a 64 by 64 grid, chunky and outlined like the screens it recalls.
const CLOUD = "M18 50h30a10 10 0 0 0 1-20 13 13 0 0 0-25-3 9 9 0 0 0-6 23z"

const Sun = ({ x = 32, y = 32, r = 13 }) => (
  <g>
    <circle
      className={styles.rays}
      cx={x}
      cy={y}
      r={r + 7}
      strokeDasharray="4 5.4"
      strokeWidth={8}
    />
    <circle className={styles.sun} cx={x} cy={y} r={r} />
  </g>
)

const Moon = ({ x = 32, y = 32, r = 14 }) => (
  <path
    className={styles.moon}
    d={`M${x + 4} ${y - r}a${r} ${r} 0 1 0 ${r - 4} ${r * 1.6}a${r * 0.95} ${r * 0.95} 0 0 1-${r - 4}-${r * 1.6}z`}
  />
)

const Star = ({ x, y }: { x: number; y: number }) => (
  <path
    className={styles.star}
    d={`M${x} ${y - 4}l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z`}
  />
)

const Cloud = ({ shade = false, dx = 0, dy = 0 }) => (
  <path
    className={shade ? styles.cloudShade : styles.cloud}
    d={CLOUD}
    transform={`translate(${dx} ${dy})`}
  />
)

function Sky({ condition, night }: { condition: Condition; night: boolean }) {
  switch (condition) {
    case "clear":
      return night ? (
        <>
          <Moon />
          <Star x={14} y={18} />
          <Star x={50} y={14} />
          <Star x={52} y={46} />
        </>
      ) : (
        <Sun />
      )
    case "partly-cloudy":
      return (
        <>
          {night ? <Moon x={22} y={22} r={12} /> : <Sun x={24} y={22} r={10} />}
          <Cloud dx={4} dy={6} />
        </>
      )
    case "cloudy":
      return (
        <>
          <Cloud shade dx={-6} dy={-8} />
          <Cloud dx={2} dy={2} />
        </>
      )
    case "rain":
      return (
        <>
          <Cloud dy={-8} />
          <path
            className={styles.rain}
            d="M22 48l-4 10M32 48l-4 10M42 48l-4 10"
          />
        </>
      )
    case "snow":
      return (
        <>
          <Cloud dy={-8} />
          <Star x={20} y={53} />
          <Star x={32} y={57} />
          <Star x={44} y={53} />
        </>
      )
    case "thunderstorm":
      return (
        <>
          <Cloud shade dy={-8} />
          <path
            className={styles.bolt}
            d="M34 38l-10 14h7l-4 11 12-16h-7l4-9z"
          />
        </>
      )
    case "fog":
      return (
        <path className={styles.fog} d="M10 22h44M16 32h36M10 42h44M18 52h30" />
      )
  }
}

/**
 * A large, outlined picture of the sky for a forecast screen: the sun, the
 * moon, clouds, rain, snow, a storm or fog. Every color is a token; the icon
 * is an image named for its condition.
 */
export function ConditionIcon({
  condition,
  night = false,
  label,
  className,
  ...rest
}: ConditionIconProps) {
  return (
    <svg
      className={[styles.icon, className].filter(Boolean).join(" ")}
      viewBox="0 0 64 64"
      role="img"
      aria-label={label ?? CONDITION_LABELS[condition][night ? 1 : 0]}
      {...rest}
    >
      <Sky condition={condition} night={night} />
    </svg>
  )
}
