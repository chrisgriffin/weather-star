import { render, screen } from "@testing-library/react"
import { expect, test } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { Footer } from "./footer"

test("the footer credits Chris Griffin and links to his site (#127)", async () => {
  const { container } = render(<Footer />)
  expect(screen.getByRole("contentinfo")).toHaveTextContent(
    "Made by Chris Griffin",
  )
  expect(screen.getByRole("link", { name: "Chris Griffin" })).toHaveAttribute(
    "href",
    "https://chrisgriffin.io",
  )
  await expectNoViolations(container)
})
