import figma from "@figma/code-connect"

import { ConditionIcon } from "./condition-icon"

// Placeholder until a Figma file exists: `init --figma-file <key>` writes it.
figma.connect(
  ConditionIcon,
  "https://www.figma.com/design/FIGMA_FILE_KEY?node-id=0-5",
  {
    props: {
      condition: figma.enum("Condition", {
        Clear: "clear",
        "Partly cloudy": "partly-cloudy",
        Cloudy: "cloudy",
        Rain: "rain",
        Snow: "snow",
        Thunderstorm: "thunderstorm",
        Fog: "fog",
      }),
      night: figma.boolean("Night"),
    },
    example: ({ condition, night }) => (
      <ConditionIcon condition={condition} night={night} />
    ),
  },
)
