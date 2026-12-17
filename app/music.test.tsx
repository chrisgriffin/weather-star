import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { type Player, type Track, TRACKS, useMusic } from "./music"
import { MusicButton } from "./music-button"

/** An audio element that plays nothing: it records what it was asked to play. */
class FakePlayer extends EventTarget {
  paused = true
  src = ""
  /** False while the browser would hold sound until a click or a key. */
  allowed = true
  played: string[] = []

  play() {
    if (!this.allowed)
      return Promise.reject(new DOMException("blocked", "NotAllowedError"))
    this.paused = false
    this.played.push(this.src)
    this.dispatchEvent(new Event("play"))
    return Promise.resolve()
  }

  pause() {
    if (this.paused) return
    this.paused = true
    this.dispatchEvent(new Event("pause"))
  }

  /** The track runs out. */
  end() {
    this.paused = true
    this.dispatchEvent(new Event("ended"))
  }
}

const TWO: readonly Track[] = [
  { title: "One", src: "one.mp3" },
  { title: "Two", src: "two.mp3" },
]

function fake(allowed = true) {
  const player = new FakePlayer()
  player.allowed = allowed
  const create = () => player as unknown as Player
  return { player, create }
}

/** Lets a rejected play's catch run. */
const settle = () => act(() => Promise.resolve())

test("ten tracks, each with a title and a file (#125)", () => {
  expect(TRACKS).toHaveLength(10)
  expect(TRACKS[0].title).toBe("Entering The Dream World")
  TRACKS.forEach(track => expect(track.src).toMatch(/\.mp3$/))
})

test("the music is on from the start, on the first track (#125)", () => {
  const { player, create } = fake()
  const { result } = renderHook(() => useMusic(TWO, create))
  expect(player.played).toEqual(["one.mp3"])
  expect(result.current.playing).toBe(true)
})

test("each track runs into the next, and the last back into the first (#125)", () => {
  const { player, create } = fake()
  renderHook(() => useMusic(TWO, create))
  act(() => player.end())
  act(() => player.end())
  expect(player.played).toEqual(["one.mp3", "two.mp3", "one.mp3"])
})

test("held by the browser, it starts on the page's first click, once (#125)", async () => {
  const { player, create } = fake(false)
  const { result } = renderHook(() => useMusic(TWO, create))
  await settle()
  expect(result.current.playing).toBe(false)

  player.allowed = true
  fireEvent.click(document.body)
  expect(result.current.playing).toBe(true)
  fireEvent.keyDown(document.body, { key: "a" })
  expect(player.played).toEqual(["one.mp3"])
})

test("Pause stops it and Play starts it again (#125)", async () => {
  const { player, create } = fake()
  const { result } = renderHook(() => useMusic(TWO, create))
  act(() => result.current.toggle())
  expect(result.current.playing).toBe(false)

  // A paused player stays paused through later clicks.
  fireEvent.click(document.body)
  expect(player.paused).toBe(true)

  act(() => result.current.toggle())
  await settle()
  expect(result.current.playing).toBe(true)
  expect(player.played).toEqual(["one.mp3", "one.mp3"])
})

test("leaving the page stops the music (#125)", () => {
  const { player, create } = fake()
  const { unmount } = renderHook(() => useMusic(TWO, create))
  unmount()
  expect(player.paused).toBe(true)
})

function Harness({ create }: { create: () => Player }) {
  const { playing, toggle } = useMusic(TWO, create)
  return <MusicButton playing={playing} onToggle={toggle} />
}

test("the button names what a press does, and a first press on it while held plays rather than pausing (#125)", async () => {
  const { player, create } = fake(false)
  const { container } = render(<Harness create={create} />)
  await settle()
  expect(screen.getByRole("button", { name: "Play music" })).toBeInTheDocument()

  player.allowed = true
  const user = userEvent.setup()
  await user.click(screen.getByRole("button", { name: "Play music" }))
  expect(
    screen.getByRole("button", { name: "Pause music" }),
  ).toBeInTheDocument()
  expect(player.played).toEqual(["one.mp3"])

  await user.click(screen.getByRole("button", { name: "Pause music" }))
  expect(screen.getByRole("button", { name: "Play music" })).toBeInTheDocument()
  await expectNoViolations(container)
})
