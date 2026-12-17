import styles from "./footer.module.css"

/** The maker's credit, in the window's bottom-left corner. */
export function Footer() {
  return (
    <footer className={styles.footer}>
      {/* One line, so the footer's flex centering keeps the space before the link. */}
      <span>
        Made by{" "}
        <a href="https://chrisgriffin.io" target="_blank" rel="noreferrer">
          Chris Griffin
        </a>
      </span>
    </footer>
  )
}
