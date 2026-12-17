# Plan: The loading screen comes on like a CRT television powering up

## Technical context

[#118](https://github.com/chrisgriffin/weather-star/issues/118) wraps the screens in `.picture` inside `Stage`, and `Stage` takes a `crt` prop driven by the Settings panel. The title card's own sequence starts at `delay.sweep` (900ms).

## Design

- `Stage` gives `.picture` the `powerOn` class while `crt` is on. Turning the CRT effect on in Settings adds the class, which plays the animation again.
- `stage.module.css` defines `.powerOn` and `@keyframes power-on`, with `transform` and `filter: brightness()` stages, and `animation: none` under reduced motion.
- `.fit` takes `background: var(--ws-color-broadcast-shadow)`, which is black.
- Tokens: semantic `duration.power-on` (pointing to `duration.700`) and `easing.power-on` (`curve.linear`; the keyframes pace the stages).

## Surfaces touched

- `docs/architecture.md`: the stage's CRT layer gains the power-on.
- `docs/testing.md`: the stage test's line.
