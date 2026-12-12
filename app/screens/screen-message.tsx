import styles from "./screen-message.module.css"

export interface ScreenMessageProps {
  /** The one line: what is loading, or what is unavailable. */
  children: string
  /** The error's own words, under the line; giving it makes this an alert. */
  error?: string
}

/** A screen's loading or error state, centered on the panel. */
export function ScreenMessage({ children, error }: ScreenMessageProps) {
  if (error === undefined) return <p className={styles.message}>{children}</p>
  return (
    <div className={styles.message} role="alert">
      <p>{children}</p>
      <p className={styles.detail}>{error}</p>
    </div>
  )
}
