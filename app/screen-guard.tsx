import { Component, type ErrorInfo, type ReactNode } from "react"

interface Props {
  /** Shown in place of the screens after one throws. */
  fallback: ReactNode
  /** The screens are tried again when any of these changes. */
  resetKeys: readonly unknown[]
  children: ReactNode
}

/**
 * Keeps a screen that throws while rendering from blanking the whole app
 * (#84): it shows `fallback` instead, and tries the screens again when the
 * data reloads or the place changes (#88).
 */
export class ScreenGuard extends Component<Props, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("A screen failed to render", error, info.componentStack)
  }

  componentDidUpdate(previous: Props) {
    if (
      this.state.failed &&
      (previous.resetKeys.length !== this.props.resetKeys.length ||
        previous.resetKeys.some(
          (key, i) => !Object.is(key, this.props.resetKeys[i]),
        ))
    )
      this.setState({ failed: false })
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
