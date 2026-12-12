# Spec: Give the Current Conditions screen its broadcast look

Issue: #45

## Overview

The Current Conditions screen from #43 takes the look of the 1990s cable forecasts it recalls. The backdrop glows orange down both sides, the header band ends on a diagonal, and the panel is beveled with a drop shadow. A logo box at the top left holds placeholder text, the font is a condensed broadcast face, and a large icon shows the sky. The screen also shows which way the pressure is moving. The frame stays 640px wide whatever the station is called.

This branch is cut from #44's head, which has not merged.

## User scenarios

- A person opens the app and sees a screen in the style of a 1990s local forecast, with a logo box that says it is a placeholder.
- A clear night shows a moon with stars, a sunny afternoon shows a sun, and rain shows a cloud with drops.
- The pressure has fallen over the last three hours, and its reading ends in ↓.
- The nearest station has a long name, and the bottom bar shortens it instead of pushing the clock off the screen.

## Functional requirements

- FR-001: `BroadcastFrame`'s one column never grows past the frame. Its bottom bar ends an overlong line in an ellipsis.
- FR-002: `BroadcastFrame` takes a `logo` slot at the left of the header band. The app fills it with placeholder text and never with a network's name or mark.
- FR-003: The backdrop runs from the sky's blue at the top to an orange glow at the bottom, so the sides beside the panel glow. The header band runs orange to magenta and ends on a diagonal. The panel has a light top and left edge, a dark bottom and right edge, and a drop shadow.
- FR-004: `font-family.broadcast` is Roboto Condensed, linked from `index.html` and `.storybook/preview-head.html`.
- FR-005: `ConditionIcon` draws `clear`, `partly-cloudy`, `cloudy`, `rain`, `snow`, `thunderstorm` and `fog`, each by day or by night where the sky differs. Every color is a `--ws-*` token, and the icon is named for its condition.
- FR-006: The NWS client turns an observation's icon URL into an icon and a day or night flag. With no icon it falls back to the cloud layers, and with neither it gives none. An observation with no sky text gets the icon's word.
- FR-007: The NWS client reads the observation nearest to three hours before the latest. Pressure that moved more than 0.02 inHg is `rising` or `falling`, and the screen appends ↑ or ↓. A failed or missing older reading gives no arrow and never an error.

## Success criteria

The issue's `Done means` (#45), verbatim:

- [x] The frame never grows past 640px: a station name too long for the bottom bar ends in an ellipsis, and the clock and every reading stay on screen.
- [x] The frame has a logo slot at the left of the header band, and the app fills it with placeholder text, not any network's name or mark.
- [x] A new `ConditionIcon` component draws clear, partly cloudy and cloudy skies by day and night, plus rain, snow, thunderstorms and fog. It is contracted, with a story, a test and an axe check, and the screen picks the icon from the observation's NWS icon code, falling back to its cloud layers.
- [x] The pressure reading carries ↑ or ↓ when it moved more than 0.02 inHg over the last three hours. An observation with no sky text gets a word from its icon instead of "N/A".
- [x] **Runnable:** `npx vitest run components/condition-icon` exits 0 (it exits 1 today: there is no such component).

## Out of scope

- The other screens, the screen cycle and the VHS overlay.
- Any network's name, logo or trademark.
