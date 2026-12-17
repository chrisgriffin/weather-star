import { cleanup } from "@testing-library/react"
import { afterEach } from "vitest"
import "@testing-library/jest-dom/vitest"

afterEach(cleanup)

// jsdom has no media playback: `play` and `pause` only log "not implemented".
// Stand in with a play that resolves and moves nothing, so the app's music
// mounts quietly in every test; app/music.test.tsx drives a fake player.
// Node-environment tests have no DOM, so they skip it.
if (typeof HTMLMediaElement !== "undefined") {
  Object.defineProperty(HTMLMediaElement.prototype, "play", {
    configurable: true,
    value: () => Promise.resolve(),
  })
  Object.defineProperty(HTMLMediaElement.prototype, "pause", {
    configurable: true,
    value: () => undefined,
  })
}
