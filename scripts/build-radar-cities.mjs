// Looks up every "City|State" in scripts/radar-city-names.txt in Open-Meteo's
// keyless geocoder and writes app/radar/us-cities.json: name, latitude,
// longitude and population, for the Local Radar map's labels. Run by hand
// when the list changes: npm run build:radar-cities
import { readFileSync, writeFileSync } from "node:fs"

const here = new URL(".", import.meta.url)
const names = readFileSync(new URL("radar-city-names.txt", here), "utf8")
  .split("\n")
  .map(line => line.trim())
  .filter(line => line && !line.startsWith("#"))
  .map(line => line.split("|"))

const cities = []
for (const [name, state] of names) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=20&countryCode=US`
  const { results = [] } = await (await fetch(url)).json()
  const match = results
    .filter(r => r.admin1 === state)
    .sort((a, b) => (b.population ?? 0) - (a.population ?? 0))[0]
  if (!match) throw new Error(`No match for ${name}, ${state}`)
  cities.push({
    name,
    latitude: Math.round(match.latitude * 1e4) / 1e4,
    longitude: Math.round(match.longitude * 1e4) / 1e4,
    population: match.population ?? 0,
  })
}

writeFileSync(
  new URL("../app/radar/us-cities.json", here),
  `${JSON.stringify(cities, null, 2)}\n`,
)
console.log(`${cities.length} cities`)
