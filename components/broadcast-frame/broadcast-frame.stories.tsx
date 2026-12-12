import type { Meta, StoryObj } from "@storybook/react-vite"

import { BroadcastFrame } from "./broadcast-frame"

const meta: Meta<typeof BroadcastFrame> = {
  title: "Components/BroadcastFrame",
  component: BroadcastFrame,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: {
    title: "Current",
    subtitle: "Conditions",
    clock: (
      <>
        10:32:15 AM
        <br />
        SAT DEC 12
      </>
    ),
    ticker: "Conditions at Atlanta, GA",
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
  args: { clock: undefined, ticker: undefined },
}
