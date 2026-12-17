import { Button } from "../components/button"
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
    <Button
      size="sm"
      variant="outline"
      onClick={onToggle}
      {...{ [MUSIC_BUTTON_ATTRIBUTE]: "" }}
    >
      {playing ? "Pause music" : "Play music"}
    </Button>
  )
}
