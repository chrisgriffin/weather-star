/** How far the tight bloom spreads around a bright stroke, in the screen's pixels. */
export const BLOOM_PX = 2

/** How far the wide halo spreads through the glass, in the screen's pixels. */
export const HALO_PX = 12

/**
 * How much of each makes the picture: the beam itself, a little under full
 * so the glow has room to show on bright parts, then its bloom and halo.
 */
export const LIGHT = { beam: 0.82, bloom: 0.16, halo: 0.2 }

/**
 * The picture as a CRT lit it, as an SVG filter the stage applies to its
 * screens: each line softened sideways a touch, as the signal's narrow
 * bandwidth did, then a tight bloom around the strokes and a wide halo
 * through the glass added to it. The light is added in linear light, where
 * a bright part carries far more of it than a dim one, so white text glows
 * and the dark ground behind it stays dark. Few steps, and no moving ones:
 * every step is redrawn with every frame of the picture at the window's
 * size.
 */
export function CrtSignal({ id }: { id: string }) {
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
        colorInterpolationFilters="linearRGB"
      >
        <feGaussianBlur in="SourceGraphic" stdDeviation="0.3 0" result="beam" />
        <feGaussianBlur in="beam" stdDeviation={BLOOM_PX} result="bloom" />
        <feGaussianBlur in="beam" stdDeviation={HALO_PX} result="halo" />
        <feComposite
          in="beam"
          in2="bloom"
          operator="arithmetic"
          k2={LIGHT.beam}
          k3={LIGHT.bloom}
          result="bloomed"
        />
        <feComposite
          in="bloomed"
          in2="halo"
          operator="arithmetic"
          k2="1"
          k3={LIGHT.halo}
        />
      </filter>
    </svg>
  )
}
