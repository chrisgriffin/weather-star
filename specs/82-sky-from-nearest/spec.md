# Spec: A city with a temperature but no icon: read what the decoded reading drops

## Overview

Palm Springs showed a temperature on the Local Radar but no weather icon. The weather service's decoded observations often drop fields the raw METAR they were decoded from still carries: Palm Springs' airport had the sky but no temperature (`17/M16 … T01721161` in the raw report), Atlanta's the temperature but no cloud layers (`OVC007`), Honolulu's likewise (`FEW026 SCT040`). Since #74 the loader skipped Palm Springs' airport for a volunteer station with a temperature and no sky at all. Fill a reading's missing temperature, dewpoint and cloud layers from its raw METAR, read the sky from the weather the METAR names when there is no icon, and when the station with the temperature still reports no sky, take the sky from the nearest station that does.

## User scenarios

- A viewer whose radar map covers Palm Springs, Atlanta or Honolulu sees each with a temperature and an icon.
- A viewer in Atlanta sees Current Conditions' ceiling and icon even when the decoded reading has no cloud layers.

## Functional requirements

- FR1: `metar.ts` reads a METAR's temperature and dewpoint (to a tenth from the remarks' T group, else whole degrees), cloud layers (cover and base in meters, or clear), and present weather (thunderstorm, snow, rain, fog), ignoring remarks.
- FR2: The loader fills a decoded reading's missing temperature, dewpoint and cloud layers from its `rawMessage`.
- FR3: The sky comes from the icon, else the METAR's present weather, else the cloud layers.
- FR4: When the reading with the temperature has no sky, the sky, description and ceiling come from the nearest station that reports one.

## Success criteria

- [ ] When the nearest station has a sky but no temperature and the next has a temperature but no sky, the conditions carry the next station's temperature and the nearest station's sky, description and ceiling.
- [ ] When the station with the temperature also has a sky, its own sky stands.
- [ ] A decoded reading's missing temperature, dewpoint and cloud layers are read from its METAR.
- [ ] **Runnable:** `npx vitest run app/weather/nws.test.ts app/weather/metar.test.ts` passes, and the new loader tests fail on `develop`.
- [ ] `npm run verify` exits 0.
