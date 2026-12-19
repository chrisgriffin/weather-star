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
import { createAudio, type Player, type Track, TRACKS, useMusic } from "./music"
import { MusicButton } from "./music-button"

/** An audio element that plays nothing: it records what it was asked to play. */
class FakePlayer extends EventTarget {
  paused = true
  /** Set by a failed load, cleared by a new src, as on a real element. */
  errored = false
  private current = ""
  get src() {
    return this.current
  }
  set src(value: string) {
    this.current = value
    this.errored = false
  }
  /** False while the browser would hold sound until a click or a key. */
  allowed = true
  /** True while the current track cannot load: play starts, sound never does. */
  broken = false
  played: string[] = []

  play() {
    // A real element whose source failed rejects play at once: no reload, no events.
    if (this.errored)
      return Promise.reject(new DOMException("failed", "NotSupportedError"))
    if (!this.allowed)
      return Promise.reject(new DOMException("blocked", "NotAllowedError"))
    this.paused = false
    this.played.push(this.src)
    this.dispatchEvent(new Event("play"))
    if (!this.broken) this.dispatchEvent(new Event("playing"))
    return Promise.resolve()
  }

  pause() {
    if (this.paused) return
    this.paused = true
    this.dispatchEvent(new Event("pause"))
  }

  /**
   * The track cannot load: the element fires error, never ended, and, as a real
   * one does, leaves paused as it was and fires no pause.
   */
  fail() {
    this.errored = true
    this.dispatchEvent(new Event("error"))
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

/** The music on two tracks that both fail to load, once each. */
function everyTrackFailed() {
  const { player, create } = fake()
  player.broken = true
  const { result } = renderHook(() => useMusic(TWO, create))
  act(() => player.fail())
  act(() => player.fail())
  return { player, result }
}

test("ten tracks, each with a title and a file (#125)", () => {
  expect(TRACKS).toHaveLength(10)
  expect(TRACKS[0].title).toBe("Entering The Dream World")
  TRACKS.forEach(track => expect(track.src).toMatch(/\.mp3$/))
})

test("the real player downloads nothing until it plays (#170)", () => {
  expect((createAudio() as HTMLAudioElement).preload).toBe("none")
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

test("a player discarded by StrictMode's second mount never plays on a later click (#125)", async () => {
  const players: FakePlayer[] = []
  const create = () => {
    const player = new FakePlayer()
    player.allowed = false
    players.push(player)
    return player as unknown as Player
  }
  renderHook(() => useMusic(TWO, create), { reactStrictMode: true })
  await settle()
  expect(players).toHaveLength(2)

  players.forEach(player => (player.allowed = true))
  fireEvent.click(document.body)
  expect(players[0].played).toEqual([])
  expect(players[1].played).toEqual(["one.mp3"])
})

test("a play aborted rather than held waits for no gesture (#125)", async () => {
  const { player, create } = fake()
  player.play = () => Promise.reject(new DOMException("aborted", "AbortError"))
  renderHook(() => useMusic(TWO, create))
  await settle()
  player.play = FakePlayer.prototype.play.bind(player)
  fireEvent.click(document.body)
  expect(player.played).toEqual([])
})

test("a track that fails to load is skipped for the next (#125)", () => {
  const { player, create } = fake()
  const { result } = renderHook(() => useMusic(TWO, create))
  act(() => player.fail())
  expect(player.played).toEqual(["one.mp3", "two.mp3"])
  expect(result.current.playing).toBe(true)
})

test("when every track fails it stops, and Play tries the list again (#125)", async () => {
  const { player, result } = everyTrackFailed()
  expect(player.played).toEqual(["one.mp3", "two.mp3"])
  expect(player.src).toBe("two.mp3")
  expect(player.paused).toBe(false)

  act(() => result.current.toggle())
  await settle()
  act(() => player.fail())
  expect(player.played).toEqual(["one.mp3", "two.mp3", "two.mp3", "one.mp3"])
})

test("a track that fails after play started never leaves Pause over silence (#125)", () => {
  const { player, create } = fake()
  player.broken = true
  const { result } = renderHook(() => useMusic(TWO, create))
  // play fired, sound never did.
  expect(result.current.playing).toBe(false)
  act(() => player.fail())
  act(() => player.fail())
  expect(result.current.playing).toBe(false)
})

test("a track that played and then failed shows Play (#125)", () => {
  const { player, create } = fake()
  const { result } = renderHook(() => useMusic(TWO, create))
  expect(result.current.playing).toBe(true)
  player.broken = true
  act(() => player.fail())
  expect(result.current.playing).toBe(false)
})

test("Play after every track failed reloads and sounds once a track loads (#125)", async () => {
  const { player, result } = everyTrackFailed()

  player.broken = false
  act(() => result.current.toggle())
  await settle()
  expect(player.played).toEqual(["one.mp3", "two.mp3", "two.mp3"])
  expect(result.current.playing).toBe(true)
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

test("the button is an icon: a triangle to play, two bars to pause (#131)", async () => {
  const { player, create } = fake(false)
  render(<Harness create={create} />)
  await settle()
  const play = screen.getByRole("button", { name: "Play music" })
  expect(play.querySelectorAll("svg path")).toHaveLength(1)
  expect(play).toHaveTextContent("")

  player.allowed = true
  await userEvent.setup().click(play)
  const pause = screen.getByRole("button", { name: "Pause music" })
  expect(pause.querySelectorAll("svg rect")).toHaveLength(2)
})
