import { useCallback, useEffect, useRef, useState } from "react"

import enteringTheDreamWorld from "./assets/music/01-entering-the-dream-world.mp3"
import saturdayMorning from "./assets/music/02-saturday-morning.mp3"
import questioningTheUniverse from "./assets/music/03-questioning-the-universe.mp3"
import cloudWatching from "./assets/music/04-cloud-watching.mp3"
import coldAndRainy from "./assets/music/05-cold-and-rainy.mp3"
import staleCookies from "./assets/music/06-stale-cookies-still-taste-pretty-good.mp3"
import indigoDreams from "./assets/music/07-indigo-dreams.mp3"
import itWasJustADream from "./assets/music/08-it-was-just-a-dream.mp3"
import imLostButThatsOk from "./assets/music/09-im-lost-but-thats-ok.mp3"
import thereWasNothingICouldDo from "./assets/music/10-there-was-nothing-i-could-do.mp3"

/** One track of the background music. */
export interface Track {
  title: string
  src: string
}

/** Ten slow lo-fi tracks by Purrple Cat (CC BY 4.0), played in this order. */
export const TRACKS: readonly Track[] = [
  { title: "Entering The Dream World", src: enteringTheDreamWorld },
  { title: "Saturday Morning", src: saturdayMorning },
  { title: "Questioning The Universe", src: questioningTheUniverse },
  { title: "Cloud Watching", src: cloudWatching },
  { title: "Cold & Rainy", src: coldAndRainy },
  { title: "Stale Cookies Still Taste Pretty Good", src: staleCookies },
  { title: "Indigo Dreams", src: indigoDreams },
  { title: "It Was Just A Dream", src: itWasJustADream },
  { title: "I'm Lost But That's Ok", src: imLostButThatsOk },
  { title: "There Was Nothing I Could Do", src: thereWasNothingICouldDo },
]

/** The parts of an audio element the music uses, so a test can stand one in. */
export type Player = Pick<
  HTMLAudioElement,
  | "play"
  | "pause"
  | "paused"
  | "src"
  | "addEventListener"
  | "removeEventListener"
>

/** Marks the Play/Pause button, whose own click is not the gesture that unblocks sound. */
export const MUSIC_BUTTON_ATTRIBUTE = "data-music-button"

const GESTURES = ["click", "keydown"] as const

const createAudio = (): Player => new Audio()

/**
 * The background music: on from the start, each track then the next, back to
 * the first after the last. A browser that holds sound until the page has
 * had a click or a key gets it played on the first one.
 * `playing` is whether sound is actually playing, so the button never says
 * Pause over silence.
 */
export function useMusic(
  tracks: readonly Track[] = TRACKS,
  createPlayer: () => Player = createAudio,
) {
  const [playing, setPlaying] = useState(false)
  const player = useRef<Player | null>(null)
  const wanted = useRef(true)
  // Tracks that failed to load in a row; the whole list failing stops rather than spins.
  const failures = useRef(0)

  useEffect(() => {
    const audio = createPlayer()
    let index = 0
    audio.src = tracks[index].src
    player.current = audio
    failures.current = 0

    // Set by cleanup: a discarded player (StrictMode mounts twice) never re-arms or plays.
    let disposed = false

    const arm = () =>
      GESTURES.forEach(type =>
        window.addEventListener(type, onGesture, { capture: true }),
      )
    const disarm = () =>
      GESTURES.forEach(type =>
        window.removeEventListener(type, onGesture, { capture: true }),
      )
    const start = () => {
      if (disposed || !wanted.current) return
      audio.play().catch((error: unknown) => {
        // Only a browser holding sound until a gesture is retried on the first click or key;
        // a pause or a new src aborts the play, and a track that cannot load fires error.
        if (disposed) return
        if (error instanceof DOMException && error.name === "NotAllowedError")
          arm()
      })
    }
    const onGesture = (event: Event) => {
      if (
        event.target instanceof Element &&
        event.target.closest(`[${MUSIC_BUTTON_ATTRIBUTE}]`)
      )
        return
      disarm()
      start()
    }
    const next = () => {
      index = (index + 1) % tracks.length
      audio.src = tracks[index].src
      start()
    }
    // A track that fails to load is skipped, as if it had ended.
    const onError = () => {
      failures.current += 1
      if (failures.current < tracks.length) next()
    }
    const onPlay = () => setPlaying(true)
    // Sound actually started (play fires before a broken track's load fails).
    const onPlaying = () => (failures.current = 0)
    const onPause = () => setPlaying(false)

    audio.addEventListener("ended", next)
    audio.addEventListener("error", onError)
    audio.addEventListener("play", onPlay)
    audio.addEventListener("playing", onPlaying)
    audio.addEventListener("pause", onPause)
    start()

    return () => {
      disposed = true
      disarm()
      audio.removeEventListener("ended", next)
      audio.removeEventListener("error", onError)
      audio.removeEventListener("play", onPlay)
      audio.removeEventListener("playing", onPlaying)
      audio.removeEventListener("pause", onPause)
      audio.pause()
      player.current = null
    }
    // One player for the page's life; a new list or factory starts over.
  }, [tracks, createPlayer])

  const toggle = useCallback(() => {
    const audio = player.current
    if (!audio) return
    if (audio.paused) {
      wanted.current = true
      // A press tries the whole list again, even after every track failed.
      failures.current = 0
      // The click itself is the gesture, so this play is allowed.
      void audio.play().catch(() => undefined)
    } else {
      wanted.current = false
      audio.pause()
    }
  }, [])

  return { playing, toggle }
}
