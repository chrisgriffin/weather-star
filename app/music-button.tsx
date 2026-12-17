import { CornerButton } from "./corner-button"
import { PauseIcon, PlayIcon } from "./icons"
import { MUSIC_BUTTON_ATTRIBUTE } from "./music"

export interface MusicButtonProps {
  /** Whether the music is sounding now. */
  playing: boolean
  /** Pauses the music, or plays it. */
  onToggle: () => void
}

/** Play/Pause for the background music, beside the Settings opener. */
export function MusicButton({ playing, onToggle }: MusicButtonProps) {
  return (
    <CornerButton
      label={playing ? "Pause music" : "Play music"}
      icon={playing ? <PauseIcon /> : <PlayIcon />}
      onClick={onToggle}
      {...{ [MUSIC_BUTTON_ATTRIBUTE]: "" }}
    />
  )
}
