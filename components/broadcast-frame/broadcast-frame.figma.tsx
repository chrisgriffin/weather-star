import figma from "@figma/code-connect"

import { BroadcastFrame } from "./broadcast-frame"

// Placeholder URL: once there is a Figma file, put in its key and this
// component's node id.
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
      lead: figma.boolean("lead"),
      tone: figma.enum("tone", { forecast: "forecast", radar: "radar" }),
      children: figma.children("Content"),
    },
    example: ({
      logo,
      title,
      subtitle,
      clock,
      ticker,
      bleed,
      lead,
      tone,
      children,
    }) => (
      <BroadcastFrame
        logo={logo}
        title={title}
        subtitle={subtitle}
        clock={clock}
        ticker={ticker}
        bleed={bleed}
        lead={lead}
        tone={tone}
      >
        {children}
      </BroadcastFrame>
    ),
  },
)
