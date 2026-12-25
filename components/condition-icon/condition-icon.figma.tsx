import figma from "@figma/code-connect"

import { ConditionIcon } from "./condition-icon"

// Placeholder URL: once there is a Figma file, put in its key and this
// component's node id.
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
