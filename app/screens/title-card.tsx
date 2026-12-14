import type { ReactNode } from "react"

import styles from "./title-card.module.css"

/**
 * The card the broadcasts opened their local segment on, drawn as original
 * artwork: a cloudy sky over a ridge and water, a warm arc and a cool arc,
 * the logo, and the title in a silver serif. The app shows it while the first
 * conditions load, where `status` tells a screen reader what is loading, and
 * in place of a screen that failed, where `showStatus` puts it on the card
 * too, so a sighted viewer does not read it as still loading (#88).
 */
export function TitleCard({
  logo,
  status,
  showStatus = false,
}: {
  logo: ReactNode
  status: string
  showStatus?: boolean
}) {
  return (
    <section className={styles.card} aria-labelledby="title-card-heading">
      <svg
        className={styles.scene}
        viewBox="0 0 640 480"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="title-card-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className={styles.skyStop} />
            <stop offset="0.55" className={styles.cloudStop} />
          </linearGradient>
          <linearGradient id="title-card-cool" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" className={styles.coolDarkStop} />
            <stop offset="1" className={styles.coolStop} />
          </linearGradient>
          <filter id="title-card-soft">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        <rect width="640" height="480" fill="url(#title-card-sky)" />
        <g className={styles.clouds} filter="url(#title-card-soft)">
          <ellipse cx="150" cy="70" rx="130" ry="34" />
          <ellipse cx="330" cy="130" rx="170" ry="40" />
          <ellipse cx="120" cy="190" rx="150" ry="36" />
          <ellipse cx="420" cy="40" rx="110" ry="26" />
        </g>
        <path
          className={styles.ridge}
          d="M0 340 L60 318 L110 300 L150 292 L200 268 L240 262 L285 236 L320 224 L345 212 L372 216 L405 214 L440 232 L470 236 L520 262 L580 280 L640 305 L640 400 L0 400 Z"
        />
        <path
          className={styles.ridgeShade}
          d="M345 212 L372 216 L405 214 L440 232 L470 236 L520 262 L580 280 L640 305 L640 400 L450 400 L410 330 L380 270 Z"
        />
        <rect className={styles.water} y="390" width="640" height="90" />
        <path className={styles.warm} d="M0 120 Q40 410 340 480 L0 480 Z" />
        <path
          d="M350 0 Q420 290 640 375 L640 0 Z"
          fill="url(#title-card-cool)"
        />
      </svg>
      <div className={styles.logo}>{logo}</div>
      <h1 id="title-card-heading" className={styles.title}>
        <span>Local</span> <span>Forecast</span>
      </h1>
      <p className={showStatus ? styles.status : styles.hidden} role="status">
        {status}
      </p>
    </section>
  )
}
