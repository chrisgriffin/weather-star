import type { ButtonHTMLAttributes, ReactNode } from "react"

import styles from "./button.module.css"

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** The label, text only; leave it out for an icon alone, named by `aria-label`. */
  children?: string
  size?: "sm" | "md" | "lg"
  /** `ghost` is a bare icon or label in the text color around it, half faded until a pointer or focus. */
  variant?: "default" | "outline" | "ghost"
  /** Rendered before the label; any icon node. */
  iconBefore?: ReactNode
}

export function Button({
  children,
  size = "md",
  variant = "default",
  iconBefore,
  className,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      className={[styles.button, styles[size], styles[variant], className]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {iconBefore}
      {children}
    </button>
  )
}
