import figma from "@figma/code-connect"

import { Card } from "./card"

// Placeholder URL: once there is a Figma file, put in its key and this
// component's node id.
figma.connect(Card, "https://www.figma.com/design/FIGMA_FILE_KEY?node-id=0-3", {
  props: {
    children: figma.children("Content"),
    padding: figma.enum("padding", { default: "default", none: "none" }),
  },
  example: ({ children, padding }) => <Card padding={padding}>{children}</Card>,
})
