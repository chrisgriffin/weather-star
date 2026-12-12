import type { LoadState } from "../weather/use-load"
import styles from "./status.module.css"

/**
 * What a screen shows before its data arrives or when it cannot: a line while
 * loading, and an alert naming what is unavailable and why.
 */
export function Status({
  state,
  loading,
  unavailable,
}: {
  state: Exclude<LoadState<unknown>, { status: "ready" }>
  loading: string
  unavailable: string
}) {
  if (state.status === "loading")
    return <p className={styles.message}>{loading}</p>
  return (
    <div className={styles.message} role="alert">
      <p>{unavailable}</p>
      <p className={styles.detail}>{state.message}</p>
    </div>
  )
}
