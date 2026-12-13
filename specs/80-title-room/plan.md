# Plan: Give the header title room for "Extended Forecast"

## Technical context

The header is a flex row: 48px padding, the 104px logo, the title (`flex: 1`), the clock and 64px padding, separated by the header's gap. The clock reserves `5.5ch` for its stretch (#73). VT323 advances 0.4em a character: the title (36px) needs 244.8px for "Extended Forecast"; the clock (24px) at "10:32:15 AM" takes 105.6px plus 52.8px.

Title room = 640 − 48 − 64 − 104 − 2 × gap − 158.4 = 265.6 − 2 × gap. With 16px: 233.6. With 8px: 249.6.

## Design

`.header`'s gap goes from `inline.lg` to `inline.sm`, in the stylesheet and the contract.

## Surfaces touched

- `components/broadcast-frame/broadcast-frame.contract.json` — the header's gap binding.
- `docs/testing.md` — the frame look test's description.
