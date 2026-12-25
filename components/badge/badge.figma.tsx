import figma from "@figma/code-connect"

import { Badge } from "./badge"

// Placeholder URL: once there is a Figma file, put in its key and this
// component's node id.
figma.connect(
  Badge,
  "https://www.figma.com/design/FIGMA_FILE_KEY?node-id=0-1",
  {
    props: {
      children: figma.string("Label"),
      tone: figma.enum("tone", {
        neutral: "neutral",
        accent: "accent",
        success: "success",
        danger: "danger",
      }),
    },
    example: ({ children, tone }) => <Badge tone={tone}>{children}</Badge>,
  },
)
