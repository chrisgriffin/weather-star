import figma from "@figma/code-connect"

import { BroadcastFrame } from "./broadcast-frame"

// Placeholder until a Figma file exists: `init --figma-file <key>` writes it.
figma.connect(
  BroadcastFrame,
  "https://www.figma.com/design/FIGMA_FILE_KEY?node-id=0-4",
  {
    props: {
      logo: figma.children("Logo"),
      title: figma.string("title"),
      subtitle: figma.string("subtitle"),
      clock: figma.children("Clock"),
      ticker: figma.children("Ticker"),
      bleed: figma.boolean("bleed"),
      children: figma.children("Content"),
    },
    example: ({ logo, title, subtitle, clock, ticker, bleed, children }) => (
      <BroadcastFrame
        logo={logo}
        title={title}
        subtitle={subtitle}
        clock={clock}
        ticker={ticker}
        bleed={bleed}
      >
        {children}
      </BroadcastFrame>
    ),
  },
)
