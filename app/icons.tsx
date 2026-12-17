/**
 * The controls' icons, drawn on a 24-unit grid in the text's color.
 * Hidden from assistive technology: each button carries its own name.
 */
function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1.25em"
      height="1.25em"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

const TEETH = [0, 45, 90, 135, 180, 225, 270, 315]

/** A gear: eight teeth around a ring. */
export function GearIcon() {
  return (
    <Icon>
      {TEETH.map(angle => (
        <rect
          key={angle}
          x="10.5"
          y="1.5"
          width="3"
          height="5"
          rx="0.75"
          transform={`rotate(${angle} 12 12)`}
        />
      ))}
      <circle
        cx="12"
        cy="12"
        r="5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
    </Icon>
  )
}

/** A right-pointing triangle. */
export function PlayIcon() {
  return (
    <Icon>
      <path d="M7 4.5v15l12.5-7.5z" />
    </Icon>
  )
}

/** Two upright bars. */
export function PauseIcon() {
  return (
    <Icon>
      <rect x="6" y="4.5" width="4" height="15" rx="1" />
      <rect x="14" y="4.5" width="4" height="15" rx="1" />
    </Icon>
  )
}

/** Four corners pointing out: the standard fullscreen icon. */
export function FullscreenIcon() {
  return (
    <Icon>
      <path
        d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  )
}

/** Four corners pointing in: the standard exit-fullscreen icon. */
export function ExitFullscreenIcon() {
  return (
    <Icon>
      <path
        d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  )
}

/** An x: two crossed bars. */
export function CloseIcon() {
  return (
    <Icon>
      <path
        d="M5.5 5.5l13 13M18.5 5.5l-13 13"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </Icon>
  )
}

/** The locate icon every map uses: a ring, its center dot and four ticks. */
export function LocateIcon() {
  return (
    <Icon>
      <circle
        cx="12"
        cy="12"
        r="7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="12" cy="12" r="3" />
      <path
        d="M12 1.5v3.5M12 19v3.5M1.5 12h3.5M19 12h3.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </Icon>
  )
}
