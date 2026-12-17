# Spec: Background music with a Play/Pause button

## Overview

Chris wants the app to play slow, jazzy lo-fi underneath the forecast, as the cable broadcasts played smooth jazz under theirs. He picked ten tracks by Purrple Cat (CC BY 4.0), led by Brain Fog and Indigo Dreams and the slower tempos, starting on "Entering The Dream World". The music is on by default, and one Play/Pause button, separate from Settings, starts and stops it. The credit goes in the Settings panel. Nothing more: no skip, no now-playing line, no shuffle, no remembered choice.

## User scenarios

- A viewer opens the app and the music plays. A browser that holds sound until the page has had a click or a key plays it on the first one.
- A viewer presses Pause music and it stops; Play music starts it again.
- A viewer opens Settings and sees who made the music, with a link to the artist and to the license.

## Functional requirements

1. Ten tracks play in a fixed order, each running into the next and the last back into the first.
2. The music is on when the page loads; there is no saved off.
3. When the browser refuses to play, the first click or key on the page starts it, unless that press is on the music's own button, which then plays it itself.
4. The button reads "Play music" unless sound is actually playing, then "Pause music".
5. The button sits beside the Settings opener in the window's corner. Both are icons (a triangle or two bars, and a gear), named for screen readers and tooltips, and stay in sight; the corner no longer fades when idle.
6. The Settings panel credits "Music: Purrple Cat, CC BY 4.0" with links to purrplecat.itch.io and the license.
7. The tracks are re-encoded at 96 kbps to keep the page light.

## Success criteria

- [ ] **Runnable:** `npx vitest run app/music` passes, and `ls app/assets/music/*.mp3 | wc -l` prints `10`.
- [ ] The music starts by itself, or on the first click or key the browser waits for, and the ten tracks play in order and then loop.
- [ ] A Play/Pause button, separate from Settings, pauses and resumes it.
- [ ] The Settings panel credits "Purrple Cat", with links to the artist's page and to CC BY 4.0.
