import { readFileSync } from "node:fs"

import { render, screen } from "@testing-library/react"
import { expect, test } from "vitest"

import { expectNoViolations } from "../test-utils/axe"
import { CornerButton } from "./corner-button"
import { GearIcon } from "./icons"

test("a corner button is named by its label, as its tooltip too (#131)", async () => {
  const { container } = render(
    <CornerButton label="Settings" icon={<GearIcon />} />,
  )
  const button = screen.getByRole("button", { name: "Settings" })
  expect(button).toHaveAttribute("title", "Settings")
  await expectNoViolations(container)
})

test("a corner button is a bare, half-faded icon, brought up full by a pointer or focus (#131)", () => {
  const css = readFileSync("app/corner-button.module.css", "utf8")
  const rest = css.match(/\.button \{[^}]*\}/)![0]
  expect(rest).toContain("background: transparent")
  expect(rest).toContain("border: 0")
  expect(rest).toContain("opacity: 0.5")
  expect(css).toMatch(
    /\.button:hover,\s*\.button:focus-visible \{\s*opacity: 1;\s*\}/,
  )
})
