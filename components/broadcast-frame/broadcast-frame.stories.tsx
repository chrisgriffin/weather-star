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
/** A station name too long for the bottom bar ends in an ellipsis. */
export const LongTicker: Story = {
  args: {
    ticker: (
      <span>
        Conditions at Atlanta, Hartsfield - Jackson Atlanta International
        Airport
      </span>
    ),
  },
}
