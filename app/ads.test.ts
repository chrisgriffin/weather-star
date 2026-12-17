import { expect, test } from "vitest"

import { ADS } from "./ads"

test("every ad's phone number is in the range set aside for fiction (#52)", () => {
  const numbers = ADS.flatMap(ad => ad.match(/\d{3}-\d{4}/g) ?? [])
  expect(numbers.length).toBeGreaterThan(0)
  for (const number of numbers) expect(number).toMatch(/^555-01\d\d$/)
})

/** The one real ad: the maker's, reached at his site, not a 555 number. */
const MAKER = (ad: string) => /CHRISGRIFFIN\.IO/i.test(ad)

test("one ad is Chris Griffin's, naming his site (#134)", () => {
  const ads = ADS.filter(MAKER)
  expect(ads).toHaveLength(1)
  expect(ads[0]).toMatch(/CHRIS GRIFFIN/)
  expect(ads[0]).not.toMatch(/\d{3}-\d{4}/)
})

test("every other ad names a way to reach it (#52)", () => {
  for (const ad of ADS.filter(ad => !MAKER(ad)))
    expect(ad).toMatch(/555-01\d\d/)
})

test("at least ten ads, and no two businesses share a number (#127)", () => {
  const business = ADS.filter(ad => !MAKER(ad))
  expect(business.length).toBeGreaterThanOrEqual(10)
  const numbers = business.map(ad => ad.match(/555-01\d\d/)![0])
  expect(new Set(numbers).size).toBe(business.length)
})
