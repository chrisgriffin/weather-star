import styles from "./logo.module.css"

/**
 * The app's logo, box and text, after the era's cable logos: "VAPOR",
 * "WEATHER" and "9000" in heavy condensed capitals, centered in a blue box
 * with a white ring inside a thin blue rim. Every measure is in em, so each
 * slot draws the same logo at its own size by setting the font size.
 */
export const Logo = () => (
  <span className={styles.logo}>
    <span>Vapor</span>
    <span>Weather </span>
    <span>9000</span>
  </span>
)
