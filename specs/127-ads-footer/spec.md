# Spec: Funnier ads, and a footer crediting Chris Griffin

## Overview

The bar's invented local ads read as plain copy; Chris wants them funnier. He also wants his own credit and a link to his site on the page, as a footer.

## User scenarios

- A viewer watching any screen but Current Conditions reads ads that are jokes in the voice of 90s cable-local spots.
- A viewer sees "Made by Chris Griffin" in the bottom-left corner and can follow the link to chrisgriffin.io.

## Functional requirements

1. At least ten ads, each an invented business with its own number in the fictional 555-0100 to 555-0199 range.
2. A footer, always shown, in the window's bottom-left corner, outside the screen's own layout, linking to https://chrisgriffin.io.
3. Under `npm run dev`, the dev controls sit above the footer, not over it.

## Success criteria

- [ ] **Runnable:** `npx vitest run app/ads app/footer` passes.
- [ ] The bar runs at least ten rewritten ads, each with its own 555-01xx number.
- [ ] A footer, "Made by Chris Griffin", stays in the window's bottom-left corner and links to https://chrisgriffin.io.
