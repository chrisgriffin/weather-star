import { expect, test } from "vitest"

import { ADS } from "./ads"

test("every ad's phone number is in the range set aside for fiction (#52)", () => {
  const numbers = ADS.flatMap(ad => ad.match(/\d{3}-\d{4}/g) ?? [])
  expect(numbers.length).toBeGreaterThan(0)
  for (const number of numbers) expect(number).toMatch(/^555-01\d\d$/)
})

test("every ad names a way to reach it (#52)", () => {
  for (const ad of ADS) expect(ad).toMatch(/555-01\d\d/)
})
