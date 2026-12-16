import { usePrefersStill } from "./reduced-motion"

// One channel of the picture, the other two zeroed, its alpha kept.
const CHANNEL = {
  red: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
  green: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
  blue: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0",
}

/** Where the three guns' beams land apart, in the screen's pixels. */
export const CONVERGENCE_PX = 0.5

/** How far, in the screen's pixels, a line of the picture wanders sideways. */
export const JITTER_PX = 1

/** The noise's seeds, each held one step as the line wander cycles them. */
export const JITTER_SEEDS = [1, 5, 9, 14, 3, 11]

/** How long, in seconds, each seed holds: the line wander changes this often. */
export const JITTER_STEP_S = 0.5

/**
 * The picture as a CRT drew it from an analog signal, as an SVG filter the
 * stage applies to its screens: each line smeared sideways as the signal's
 * narrow bandwidth did, the red and blue guns landing a little left and
 * right of the green so edges fringe in color, each line wandering sideways
 * a little as a weak signal's sync did, the bright parts blooming into a
 * glow, and the whole lifted so the phosphor mask laid over it leaves it as
 * bright as it was. Under reduced motion the lines hold still.
 */
export function CrtSignal({ id }: { id: string }) {
  const still = usePrefersStill()
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
      style={{ position: "absolute" }}
    >
      <filter
        id={id}
        x="0"
        y="0"
        width="100%"
        height="100%"
        colorInterpolationFilters="sRGB"
      >
        <feGaussianBlur
          in="SourceGraphic"
          stdDeviation="0.4 0"
          result="smear"
        />
        <feColorMatrix in="smear" values={CHANNEL.red} result="red" />
        <feOffset in="red" dx={-CONVERGENCE_PX} result="redShifted" />
        <feColorMatrix in="smear" values={CHANNEL.green} result="green" />
        <feColorMatrix in="smear" values={CHANNEL.blue} result="blue" />
        <feOffset in="blue" dx={CONVERGENCE_PX} result="blueShifted" />
        <feComposite
          in="redShifted"
          in2="green"
          operator="arithmetic"
          k2="1"
          k3="1"
          result="redGreen"
        />
        <feComposite
          in="redGreen"
          in2="blueShifted"
          operator="arithmetic"
          k2="1"
          k3="1"
          result="fringed"
        />
        {/* Noise that changes down the picture but not along a line, so
            each line moves as one; the vertical channel held at its middle,
            so nothing moves up or down. */}
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.0001 0.35"
          numOctaves="1"
          seed="1"
          result="noise"
        >
          {!still && (
            <animate
              attributeName="seed"
              values={JITTER_SEEDS.join(";")}
              // SMIL's dur spans the whole values list, so each seed holds
              // one step only when dur is the seeds times the step.
              dur={`${JITTER_SEEDS.length * JITTER_STEP_S}s`}
              calcMode="discrete"
              repeatCount="indefinite"
            />
          )}
        </feTurbulence>
        <feColorMatrix
          in="noise"
          values="1 0 0 0 0  0 0 0 0 0.5  0 0 0 0 0  0 0 0 0 1"
          result="sideways"
        />
        <feDisplacementMap
          in="fringed"
          in2="sideways"
          scale={JITTER_PX}
          xChannelSelector="R"
          yChannelSelector="G"
          result="wandered"
        />
        {/* The bright parts alone, spread into a glow and added back. */}
        <feColorMatrix
          in="wandered"
          values="2 0 0 0 -1.2  0 2 0 0 -1.2  0 0 2 0 -1.2  0 0 0 1 0"
          result="highlights"
        />
        <feGaussianBlur in="highlights" stdDeviation="3" result="glow" />
        <feComposite
          in="wandered"
          in2="glow"
          operator="arithmetic"
          k2="1"
          k3="0.25"
          result="bloomed"
        />
        <feComponentTransfer in="bloomed">
          <feFuncR type="linear" slope="1.12" />
          <feFuncG type="linear" slope="1.12" />
          <feFuncB type="linear" slope="1.12" />
        </feComponentTransfer>
      </filter>
    </svg>
  )
}
