import type { Meta, StoryObj } from "@storybook/react-vite"

import { type Condition, ConditionIcon } from "./condition-icon"

const CONDITIONS: Condition[] = [
  "clear",
  "partly-cloudy",
  "cloudy",
  "rain",
  "snow",
  "thunderstorm",
  "fog",
]

const meta: Meta<typeof ConditionIcon> = {
  title: "Components/ConditionIcon",
  component: ConditionIcon,
  tags: ["autodocs"],
  parameters: { backgrounds: { default: "dark" } },
  args: { condition: "clear", night: false },
}
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Every condition by day, then by night, on the broadcast panel's blue. */
export const AllConditions: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(7, 96px)",
        gap: 16,
        padding: 16,
        background: "var(--ws-color-broadcast-panel)",
      }}
    >
      {[false, true].flatMap(night =>
        CONDITIONS.map(condition => (
          <ConditionIcon
            key={`${condition}-${night}`}
            condition={condition}
            night={night}
          />
        )),
      )}
    </div>
  ),
}
