import { useEffect, useState } from "react"

import styles from "./clock.module.css"

/** The time and date, in the place's own time zone when it is known. */
export function formatClock(now: Date, timeZone?: string | null) {
  const zone = timeZone ?? undefined
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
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
export function Clock({ timeZone }: { timeZone?: string | null }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  const { time, date } = formatClock(now, timeZone)
  return (
    <time className={styles.clock} dateTime={now.toISOString()}>
      <span>{time}</span>
      <span>{date}</span>
    </time>
  )
}
