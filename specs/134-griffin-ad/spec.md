# Spec: An ad for Chris Griffin among the bar's fake ads

## Overview

Chris asked to be among the fake ads the bar crawls between the condition lines. One ad for him, in the same 90s local-cable voice, sends people to chrisgriffin.io; as the one real ad it gives his web address instead of a 555 number.

## Functional requirements

1. `ADS` holds one ad for Chris Griffin that names chrisgriffin.io and no phone number.
2. Every other ad keeps its own 555-01xx number, and there are still at least ten of them.

## Success criteria

- [ ] **Runnable:** `npx vitest run app/ads app/ticker` passes.
- [ ] One ad in `ADS` is for Chris Griffin and names chrisgriffin.io; every other ad still gives its own 555-01xx number.
