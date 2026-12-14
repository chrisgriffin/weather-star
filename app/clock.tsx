import { useEffect, useState } from "react"

import styles from "./clock.module.css"

/**
 * The time and date, in the place's own time zone when it is known: "5:04:09
 * PM", or "17:04:09" on a 24-hour clock.
 */
export function formatClock(
  now: Date,
  timeZone?: string | null,
  hour12 = true,
) {
  const zone = timeZone ?? undefined
  const time = new Intl.DateTimeFormat("en-US", {
    hour: hour12 ? "numeric" : "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: hour12 ? "h12" : "h23",
    timeZone: zone,
  }).format(now)
  const date = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: zone,
  })
    .format(now)
    .replace(",", "")
    .toUpperCase()
  return { time, date }
}

/** The header's clock: the time to the second, and the date under it. */
export function Clock({
  timeZone,
  hour12 = true,
}: {
  timeZone?: string | null
  /** False for a 24-hour clock. */
  hour12?: boolean
}) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  const { time, date } = formatClock(now, timeZone, hour12)
  return (
    <time className={styles.clock} dateTime={now.toISOString()}>
      <span>{time}</span>
      <span>{date}</span>
    </time>
  )
}
