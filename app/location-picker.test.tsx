import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { LocationPicker } from "./location-picker"

const denver = { name: "Denver, Colorado", latitude: 39.74, longitude: -104.98 }
const denverIowa = { name: "Denver, Iowa", latitude: 42.67, longitude: -92.34 }

function setup(search = vi.fn(async () => [denver, denverIowa])) {
  const onChoose = vi.fn()
  const onLocateMe = vi.fn()
  const view = render(
    <LocationPicker
      onChoose={onChoose}
      onLocateMe={onLocateMe}
      search={search}
    />,
  )
  return { ...view, onChoose, onLocateMe, search, user: userEvent.setup() }
}

test("Change location searches a city or ZIP and offers the matching places (#47)", async () => {
  const { user, search, onChoose } = setup()
  const toggle = screen.getByRole("button", { name: "Change location" })
  expect(toggle).toHaveAttribute("aria-expanded", "false")
  await user.click(toggle)
  expect(toggle).toHaveAttribute("aria-expanded", "true")

  await user.type(screen.getByLabelText("City or ZIP"), "Denver{Enter}")
  expect(search).toHaveBeenCalledWith("Denver")
  const matches = await screen.findByRole("list", { name: "Matching places" })
  expect(matches).toHaveTextContent("Denver, Colorado")
  expect(matches).toHaveTextContent("Denver, Iowa")

  await user.click(screen.getByRole("button", { name: "Denver, Colorado" }))
  expect(onChoose).toHaveBeenCalledWith(denver)
  expect(screen.queryByLabelText("City or ZIP")).toBeNull()
})

test("says when no US place matches, and when the search fails", async () => {
  const search = vi
    .fn()
    .mockResolvedValueOnce([])
    .mockRejectedValueOnce(new Error("The place search answered 503"))
  const { user } = setup(search)
  await user.click(screen.getByRole("button", { name: "Change location" }))
  const field = screen.getByLabelText("City or ZIP")
  await user.type(field, "zzzz{Enter}")
  expect(
    await screen.findByText("No US place matches “zzzz”."),
  ).toBeInTheDocument()
  await user.click(screen.getByRole("button", { name: "Search" }))
  expect(await screen.findByRole("alert")).toHaveTextContent("503")
})

test("an empty search asks nothing", async () => {
  const { user, search } = setup()
  await user.click(screen.getByRole("button", { name: "Change location" }))
  await user.click(screen.getByRole("button", { name: "Search" }))
  expect(search).not.toHaveBeenCalled()
})

test("Use my location asks for the browser's position", async () => {
  const { user, onLocateMe } = setup()
  await user.click(screen.getByRole("button", { name: "Use my location" }))
  expect(onLocateMe).toHaveBeenCalledTimes(1)
})

test("has no accessibility violations, closed or showing matches", async () => {
  const { user, container } = setup()
  await expectNoViolations(container)
  await user.click(screen.getByRole("button", { name: "Change location" }))
  await user.type(screen.getByLabelText("City or ZIP"), "Denver{Enter}")
  await screen.findByRole("list", { name: "Matching places" })
  await expectNoViolations(container)
})
