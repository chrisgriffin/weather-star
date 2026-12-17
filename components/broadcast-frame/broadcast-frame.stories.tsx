import type { Meta, StoryObj } from "@storybook/react-vite"

import { BroadcastFrame } from "./broadcast-frame"

const meta: Meta<typeof BroadcastFrame> = {
  title: "Components/BroadcastFrame",
  component: BroadcastFrame,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: {
    logo: (
      <>
        Your
        <br />
        Logo
        <br />
        Here
      </>
    ),
    title: "Current",
    subtitle: "Conditions",
    clock: (
      <>
        10:32:15 AM
        <br />
        SAT DEC 12
      </>
    ),
    ticker: <span>Conditions at Atlanta, GA</span>,
    children: "The screen's content sits on this panel.",
  },
}
export default meta
type Story = StoryObj<typeof meta>

export const TwoLineTitle: Story = {}
export const OneLineTitle: Story = {
  args: { title: "Almanac", subtitle: undefined },
}
export const Bare: Story = {
  args: { logo: undefined, clock: undefined, ticker: undefined },
}
/** A map runs edge to edge, with no panel around it. */
export const Bleed: Story = {
  args: { bleed: true, children: "A map fills this row edge to edge." },
}
/** The radar's own screen: a lavender header, a white title and no bar. */
export const Radar: Story = {
  args: {
    title: "Local",
    subtitle: "Radar",
    tone: "radar",
    bleed: true,
    clock: "Precip: Light to Heavy",
    children: "The map runs to the bottom of the screen.",
  },
}
/** A place's name leads the title in white. */
export const Lead: Story = {
  args: { title: "Atlanta", subtitle: "Extended Forecast", lead: true },
}
/** A station name too long for the bottom bar ends in an ellipsis. */
export const LongTicker: Story = {
  args: {
    ticker:
      "Conditions at Atlanta, Hartsfield - Jackson Atlanta International Airport",
  },
}
