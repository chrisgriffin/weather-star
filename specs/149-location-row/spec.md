# Spec: Settings: a Location field with the locate icon before it

## Overview

The Settings panel's place field is labeled "Location", and the browser's position is asked for from an icon button left of the field, drawn as the locate icon maps use, instead of a text button at the panel's foot.

## User scenarios

- A viewer opens Settings and sees one row: the locate icon, the Location field, Search.
- A viewer clicks the locate icon and the browser is asked for its position, as "Use my location" did.

## Functional requirements

- FR-1: The field's label is "Location".
- FR-2: An icon-only button named "Use my location" (its title too) sits before the field in the search row; it asks the browser as before.
- FR-3: The text button at the panel's foot is removed.
- FR-4: The icon button, the field and Search are one height.

## Success criteria

- [ ] **Runnable:** `npx vitest run app/settings-panel` passes.
- [ ] The field is labeled "Location", and an icon-only button named "Use my location" sits before it on the same row (`app/settings-panel.test.tsx`).
- [ ] The text "Use my location" button at the panel's foot is gone.
- [ ] In a headless screenshot of the build, the icon button, the field and Search share one row at one height.
