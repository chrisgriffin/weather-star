import { expect, test } from "vitest"

import { parseMetar } from "./metar"

// Real reports from Dec 13, 2026, each with a field the decoded reading lacked.
const PALM_SPRINGS =
  "KPSP 132256Z AUTO VRB03KT 10SM CLR 17/M16 A3023 RMK AO2 T01721161 $"
const ATLANTA =
  "KATL 132252Z 08010G16KT 9SM OVC007 12/10 A3008 RMK AO2 SLP186 CIG 006V008 T01170"
const HONOLULU =
  "PHNL 132253Z 07013KT 10SM FEW026 SCT040 SCT050 27/19 A3009 RMK AO2 RAE2157 SLP18"

test("reads the temperature to a tenth from the remarks, below zero too (#82)", () => {
  expect(parseMetar(PALM_SPRINGS)).toMatchObject({
    temperature: 17.2,
    dewpoint: -16.1,
  })
})

test("without the remarks' T group, reads the whole degrees from the body (#82)", () => {
  expect(parseMetar(HONOLULU)).toMatchObject({ temperature: 27, dewpoint: 19 })
  expect(
    parseMetar("KXYZ 132256Z 00000KT 10SM CLR M05/M12 A3023"),
  ).toMatchObject({ temperature: -5, dewpoint: -12 })
})

test("an incomplete Atlanta T group falls back to the body's degrees (#82)", () => {
  expect(parseMetar(ATLANTA)).toMatchObject({ temperature: 12, dewpoint: 10 })
})

test("reads each cloud layer's cover and base in meters, and a clear sky (#82)", () => {
  expect(parseMetar(HONOLULU).cloudLayers).toEqual([
    { amount: "FEW", base: { unitCode: "wmoUnit:m", value: 792.48 } },
    { amount: "SCT", base: { unitCode: "wmoUnit:m", value: 1219.2 } },
    { amount: "SCT", base: { unitCode: "wmoUnit:m", value: 1524 } },
  ])
  expect(parseMetar(ATLANTA).cloudLayers).toEqual([
    { amount: "OVC", base: { unitCode: "wmoUnit:m", value: 213.36 } },
  ])
  expect(parseMetar(PALM_SPRINGS).cloudLayers).toEqual([
    { amount: "CLR", base: { unitCode: "wmoUnit:m", value: null } },
  ])
})

test.each([
  ["KXYZ 132256Z 00000KT 2SM -TSRA BKN020 20/18 A3000", "thunderstorm"],
  ["KXYZ 132256Z 00000KT 1SM +SN OVC010 M02/M04 A3000", "snow"],
  ["KXYZ 132256Z 00000KT 5SM -RA BR OVC010 10/09 A3000", "rain"],
  ["KXYZ 132256Z 00000KT 5SM -FZDZ OVC010 00/M01 A3000", "rain"],
  ["KXYZ 132256Z 00000KT 1/4SM FG VV002 10/10 A3000", "fog"],
  ["KXYZ 132256Z 00000KT 10SM VCTS SCT050CB 25/20 A3000", "thunderstorm"],
  // Vicinity weather other than thunder is not the sky at the station.
  ["KXYZ 132256Z 00000KT 10SM VCFG CLR 10/09 A3000", null],
  ["KXYZ 132256Z 00000KT 10SM VCSH FEW030 10/09 A3000", null],
  ["KXYZ 132256Z 00000KT 10SM VCBLSN CLR M05/M08 A3000", null],
  ["KXYZ 132256Z 00000KT 10SM VCBLDU CLR 30/02 A3000", null],
  ["KXYZ 132256Z 00000KT 10SM VCSS CLR 30/02 A3000", null],
  ["KXYZ 132256Z 00000KT 10SM VCDS CLR 30/02 A3000", null],
  ["KXYZ 132256Z 00000KT 10SM VCPO CLR 30/02 A3000", null],
  ["KXYZ 132256Z 00000KT 10SM VCVA CLR 30/02 A3000", null],
  ["KXYZ 132256Z 00000KT 5SM -RA VCFG OVC010 10/09 A3000", "rain"],
  [ATLANTA, null],
  // Remarks like RAE2157 (rain ended at 21:57) are history, not weather now.
  [HONOLULU, null],
])("present weather in %s is %s (#82)", (raw, weather) => {
  expect(parseMetar(raw).weather).toBe(weather)
})

test("a report it cannot read gives nothing, not a guess (#82)", () => {
  expect(parseMetar("")).toEqual({
    temperature: null,
    dewpoint: null,
    cloudLayers: [],
    weather: null,
  })
})
