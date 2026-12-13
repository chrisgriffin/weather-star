import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { DevControls } from "./dev-controls"

const props = {
  index: 2,
  count: 9,
  page: "radar",
  paused: false,
  onStep: vi.fn(),
  onPause: vi.fn(),
}

test("names the page and its place in the cycle (#78)", () => {
  render(<DevControls {...props} />)
  expect(
    screen.getByRole("complementary", { name: "Dev controls" }),
  ).toHaveTextContent("3/9 radar")
})

test("steps back and forth and pauses and resumes (#78)", async () => {
  const user = userEvent.setup()
  const onStep = vi.fn()
  const onPause = vi.fn()
  const { rerender } = render(
    <DevControls {...props} onStep={onStep} onPause={onPause} />,
  )
  await user.click(screen.getByRole("button", { name: "Previous screen" }))
  expect(onStep).toHaveBeenLastCalledWith(-1)
  await user.click(screen.getByRole("button", { name: "Next screen" }))
  expect(onStep).toHaveBeenLastCalledWith(1)
  await user.click(screen.getByRole("button", { name: "Pause" }))
  expect(onPause).toHaveBeenLastCalledWith(true)
  rerender(<DevControls {...props} paused onStep={onStep} onPause={onPause} />)
  await user.click(screen.getByRole("button", { name: "Resume" }))
  expect(onPause).toHaveBeenLastCalledWith(false)
})

test("has no axe violations, playing or paused (#78)", async () => {
  const { container, rerender } = render(<DevControls {...props} />)
  await expectNoViolations(container)
  rerender(<DevControls {...props} paused />)
  await expectNoViolations(container)
})
