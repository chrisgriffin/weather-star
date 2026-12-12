import figma from "@figma/code-connect"

import { BroadcastFrame } from "./broadcast-frame"

// Placeholder until a Figma file exists: `init --figma-file <key>` writes it.
figma.connect(
  BroadcastFrame,
  "https://www.figma.com/design/FIGMA_FILE_KEY?node-id=0-4",
  {
    props: {
      title: figma.string("title"),
      subtitle: figma.string("subtitle"),
      clock: figma.children("Clock"),
      ticker: figma.children("Ticker"),
      children: figma.children("Content"),
    },
    example: ({ title, subtitle, clock, ticker, children }) => (
      <BroadcastFrame
        title={title}
        subtitle={subtitle}
        clock={clock}
        ticker={ticker}
      >
        {children}
      </BroadcastFrame>
    ),
  },
)
