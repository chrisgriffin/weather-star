# VaporWeather 9000

A weather app styled after the local forecasts on 1990s cable TV. It shows live National Weather Service data for any US city or ZIP, over lo-fi music.

- **Live:** [vaporweather9000.chrisgriffin.io](https://vaporweather9000.chrisgriffin.io/)
- **Storybook:** [vaporweather9000.chrisgriffin.io/storybook](https://vaporweather9000.chrisgriffin.io/storybook/)
- **Project page:** [chrisgriffin.io/projects/vaporweather-9000](https://chrisgriffin.io/projects/vaporweather-9000), with screenshots and a short write-up

## What it shows

A title card plays while the data loads. Then five screens cycle, about ten seconds each.

| Screen | Shows |
| --- | --- |
| Current Conditions | Temperature, sky, wind, humidity, dewpoint, ceiling, visibility, pressure |
| Local Forecast | Today, tonight and tomorrow, with any active alerts |
| Extended Forecast | Highs, lows and skies for the next three days |
| Local Radar | The last 50 minutes of NEXRAD radar, with nearby cities' temperatures |
| Travel Forecast | Highs and lows for major US cities |

The bar along the bottom types out the current conditions or scrolls fake local ads. A CRT TV effect sits over the whole picture.

## Using it

- **Pick a place.** Open Settings (the gear, bottom right), then search a city or ZIP or press the locate icon. Until you pick one, it shows Atlanta, or your browser's location once you allow it.
- **Link to a place.** Add coordinates to the address, like `?lat=33.75&lon=-84.39`.
- **Change units.** Settings also switches imperial or metric, the 12- or 24-hour clock, and the CRT effect. The browser remembers your choices.
- **Step through screens** with the arrow keys.
- **Play music or go fullscreen** with the icons beside the gear.

## Data and credits

- Weather from the [National Weather Service API](https://www.weather.gov/documentation/services-web-api)
- Radar from [Iowa State University's NEXRAD mosaic](https://mesonet.agron.iastate.edu/ogc/)
- Place search from [Open-Meteo's geocoder](https://open-meteo.com/en/docs/geocoding-api)
- Map outlines from the US Census (`us-atlas`) and Natural Earth (`sane-topojson`)
- Music by Purrple Cat (CC BY 4.0), credited in Settings

None of these need an API key, and the app has no server of its own. Your browser calls each service directly.

## Run it locally

```bash
npm install
npm run dev        # the app at http://localhost:5173
npm run build      # a production build in dist/
npm run storybook  # the components and token pages
npm run verify     # every check CI runs
```

In dev, a bar in the bottom-left corner pauses the cycle and steps through screens.

## How it's built

- **`app/`** is the app, in React with Vite and CSS Modules.
- **`tokens/`** and **`components/`** are the app's own design system. Every component has a contract listing its props, structure and tokens. CI fails when the code drifts from its contract, which keeps a coding agent honest when it works here.
- **Netlify** publishes `main` to the live site and builds a preview for every PR. Google Analytics runs on the live site only.

## Docs

- [Architecture](docs/architecture.md) covers how the parts fit.
- [Testing](docs/testing.md) covers what the tests check and how to add one.
- [Releasing](docs/releasing.md) covers how a change ships.
- [Decision records](docs/adr/README.md)

## License

MIT
