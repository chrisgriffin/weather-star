import type { HTMLAttributes, ReactNode } from "react"

import styles from "./broadcast-frame.module.css"

export interface BroadcastFrameProps extends HTMLAttributes<HTMLDivElement> {
  /** The title's first line, "Current". */
  title: string
  /** The title's second line, "Conditions"; a one-line title leaves it out. */
  subtitle?: string
  /** Rendered in the box at the left of the header band, for a logo. */
  logo?: ReactNode
  /** Rendered at the right of the header band, for the clock. */
  clock?: ReactNode
  /** Rendered in the bar along the bottom. */
  ticker?: ReactNode
  /** The content runs edge to edge, with no panel around it: a map. */
  bleed?: boolean
  /** The title's first line is a place's name, set in white over the second. */
  lead?: boolean
  /** "radar" is the radar's own screen: a lavender header and no bar. */
  tone?: "forecast" | "radar"
  /** The screen's content, on the panel. */
  children: ReactNode
}

/**
 * The frame every forecast screen shares: a header band with a logo box, a
 * two-line title and a clock, the content panel, and a bar along the bottom.
 * It is drawn at 640 by 480, or at `--screen-width` by `--screen-height`
 * where whoever places it sets them; whoever places it scales it to fit.
 */
export function BroadcastFrame({
  logo,
  title,
  subtitle,
  clock,
  ticker,
  bleed = false,
  lead = false,
  tone = "forecast",
  children,
  className,
  ...rest
}: BroadcastFrameProps) {
  return (
    <div
      className={[styles.frame, className].filter(Boolean).join(" ")}
      data-tone={tone}
      {...rest}
    >
      <header className={styles.header}>
        <div className={styles.logo}>{logo}</div>
        <h1 className={styles.title} data-lead={lead || undefined}>
          <span>{title}</span>
          {subtitle && (
            <>
              {" "}
              <span>{subtitle}</span>
            </>
          )}
        </h1>
        <div className={styles.clock}>{clock}</div>
      </header>
      <div className={styles.panel} data-bleed={bleed || undefined}>
        {children}
      </div>
      {tone === "forecast" && <div className={styles.ticker}>{ticker}</div>}
    </div>
  )
}
