# Spec: Close the Settings panel from an x at its top

## Overview

The Settings panel closes from an x icon in its top corner, in place of the Close button at its foot. Built on #132, but pushed there after it merged, so it never reached `develop`.

## Functional requirements

1. A ghost `Button` with an x icon (`CloseIcon`), named "Close settings" with the tooltip "Close", is the panel's first element, set in its top corner without a row of its own.
2. It closes the panel; Escape still does too. The Close button at the panel's foot is gone.

## Success criteria

- [ ] **Runnable:** `npx vitest run app/settings-panel` passes.
- [ ] An x icon at the Settings panel's top, named "Close settings", closes it, and is its only close button.
