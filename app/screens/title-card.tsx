import { type ReactNode, useEffect, useRef } from "react"

import footageMp4 from "../assets/title-card-clouds.mp4"
import footageWebm from "../assets/title-card-clouds.webm"
import poster from "../assets/title-card-clouds.jpg"
import { usePrefersStill } from "../reduced-motion"
import hidden from "../visually-hidden.module.css"
import styles from "./title-card.module.css"

/**
 * The card the broadcasts opened their local segment on: time-lapse footage
 * of clouds over hills (public domain, from the National Park Service), a warm
 * arc and a cool arc, the logo, and the title in a silver serif. As the
 * broadcasts did, the warm arc sweeps in, then the title fades and grows into
 * place, then the logo; under reduced motion all of it is there at once and
 * the footage holds on its first frame, following the setting live: turned on
 * mid-card, it stops the footage there; turned off, it plays again.
 *
 * The app shows it while the first conditions load, where `status` tells a
 * screen reader what is loading, and in place of a screen that failed, where
 * `showStatus` puts it on the card too, so a sighted viewer does not read it
 * as still loading (#88).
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
  const still = usePrefersStill()
  const footage = useRef<HTMLVideoElement>(null)
  // `autoPlay` acts only at load, so a change of the setting while the card
  // is up (the failed-screen card can stay indefinitely) is applied here.
  useEffect(() => {
    const video = footage.current
    if (!video) return
    if (still) {
      video.pause()
      video.currentTime = 0
    } else {
      // A browser that refuses autoplay rejects; the poster stands in.
      void video.play()?.catch(() => {})
    }
  }, [still])
  return (
    <section className={styles.card} aria-labelledby="title-card-heading">
      <video
        ref={footage}
        className={styles.footage}
        poster={poster}
        autoPlay={!still}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      >
        <source src={footageWebm} type="video/webm" />
        <source src={footageMp4} type="video/mp4" />
      </video>
      <svg
        className={styles.scene}
        viewBox="0 0 640 480"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          {/* Lit as the broadcasts' arcs were: the warm one bright at its
              middle, going to rust at its edges; the cool one near-black at
              the top, light violet at the foot. The warm one is centred just
              inside its inner curve, so that curve is the brightest part. */}
          <radialGradient id="title-card-warm" cx="0.26" cy="0.7" r="0.6">
            <stop offset="0" className={styles.warmStop} />
            <stop offset="0.3" className={styles.warmStop} />
            <stop offset="1" className={styles.warmEdgeStop} />
          </radialGradient>
          <linearGradient id="title-card-cool" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className={styles.coolTopStop} />
            <stop offset="0.45" className={styles.coolMidStop} />
            <stop offset="1" className={styles.coolStop} />
          </linearGradient>
        </defs>
        <path
          className={styles.warm}
          d="M0 120 Q40 410 340 480 L0 480 Z"
          fill="url(#title-card-warm)"
        />
        <path
          className={styles.cool}
          d="M350 0 Q420 290 640 375 L640 0 Z"
          fill="url(#title-card-cool)"
        />
      </svg>
      <div className={styles.logo}>{logo}</div>
      <h1 id="title-card-heading" className={styles.title}>
        <span>Local</span> <span>Forecast</span>
      </h1>
      <p className={showStatus ? styles.status : hidden.hidden} role="status">
        {status}
      </p>
    </section>
  )
}
