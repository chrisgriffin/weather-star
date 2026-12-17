import type { ButtonHTMLAttributes, ReactNode } from "react"

import styles from "./corner-button.module.css"

export interface CornerButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** The button's name, read out and shown as its tooltip. */
  label: string
  /** The icon drawn in its place. */
  icon: ReactNode
}

/** An icon-only button for the window's corner, named by `label`. */
export function CornerButton({ label, icon, ...rest }: CornerButtonProps) {
  return (
    <button
      type="button"
      className={styles.button}
      aria-label={label}
      title={label}
      {...rest}
    >
      {icon}
    </button>
  )
}
