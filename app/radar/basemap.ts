import type { Geometry, Position } from "geojson"
import { feature, mesh } from "topojson-client"
import type { GeometryCollection, Topology } from "topojson-specification"

import type { Location } from "../weather/location"
import type { ScreenSize } from "../screen-size"
import { MAP, projector, ZOOM } from "./map"

export interface Basemap {
  /** The states and the neighboring countries filled: the land. */
  land: string
  /** The lakes, water over the land. */
  lakes: string
  /** The lines between states, and between countries. */
  borders: string
  /**
   * Natural Earth's own US outline, drawn as land only inside `seamBand`:
   * where the Census states and the 1:50m neighbors part along a border, it
   * fills the seam, so no water shows between them. Empty with no border
   * near the map.
   */
  seam: string
  /** The US's borders with its neighbors, the lines `seam` is drawn along. */
  seamBand: string
}

/**
 * How wide, in the map's pixels, the band along a US border is that the
 * seam is filled in: wider than the gap between the Census and Natural
 * Earth borders, which runs to about 4px at zoom 7, and narrow enough that
 * Natural Earth's coarser coast never shows across a bay.
 */
export const SEAM_BAND = 12

type Project = (place: Location) => [number, number]

const point = (project: Project, [longitude, latitude]: Position) =>
  project({ latitude, longitude })
    .map(n => n.toFixed(1))
    .join(" ")

const line = (project: Project, positions: Position[], close: boolean) =>
  `M${positions.map(p => point(project, p)).join("L")}${close ? "Z" : ""}`

/** Every position in a state's outline. */
const positionsOf = (geometry: Geometry): Position[] =>
  geometry.type === "Polygon"
    ? geometry.coordinates.flat()
    : geometry.type === "MultiPolygon"
      ? geometry.coordinates.flat(2)
      : []

/**
 * Whether any of `positions` falls on the map or near it: a state or line
 * wholly elsewhere is left out of the paths, so the browser draws a handful
 * of states, not fifty.
 */
function nearMap(project: Project, positions: Position[], map: ScreenSize) {
  const pad = map.width
  return positions.some(([longitude, latitude]) => {
    const [x, y] = project({ latitude, longitude })
    return x > -pad && x < map.width + pad && y > -pad && y < map.height + pad
  })
}

/** An SVG path for a GeoJSON geometry, through `project`. */
export function pathFor(geometry: Geometry, project: Project): string {
  switch (geometry.type) {
    case "Polygon":
      return geometry.coordinates.map(r => line(project, r, true)).join("")
    case "MultiPolygon":
      return geometry.coordinates
        .flatMap(polygon => polygon.map(r => line(project, r, true)))
        .join("")
    case "LineString":
      return line(project, geometry.coordinates, false)
    case "MultiLineString":
      return geometry.coordinates.map(l => line(project, l, false)).join("")
    default:
      return ""
  }
}

type States = Topology<{ states: GeometryCollection }>
type NorthAmerica = Topology<{
  countries: GeometryCollection
  lakes: GeometryCollection
}>

/** Each polygon of a geometry, so a big country is drawn only where it is near. */
const polygonsOf = (geometry: Geometry): Position[][][] =>
  geometry.type === "Polygon"
    ? [geometry.coordinates]
    : geometry.type === "MultiPolygon"
      ? geometry.coordinates
      : []

/**
 * The map under the radar: the US states from `us-atlas` (Census
 * boundaries, 1:10m), and under them the other North American countries
 * from `sane-topojson` (Natural Earth, 1:50m), so Canada, Mexico and the
 * islands near a border are land, not water; with Natural Earth's lakes
 * over both as water, since a country's outline runs through a lake.
 * Projected onto the radar's grid around `center`, and loaded on demand,
 * so the other screens never pay for it.
 */
export async function loadBasemap(
  center: Location,
  map: ScreenSize = MAP,
): Promise<Basemap> {
  const [{ default: us }, { default: continent }] = await Promise.all([
    import("us-atlas/states-10m.json"),
    import("sane-topojson/dist/north-america_50m.json"),
  ])
  const states = us as unknown as States
  const world = continent as unknown as NorthAmerica
  const { project } = projector(center, ZOOM, map)
  const near = (positions: Position[]) => nearMap(project, positions, map)
  const polygons = (geometries: Geometry[]) =>
    geometries
      .flatMap(polygonsOf)
      .filter(polygon => near(polygon.flat()))
      .map(coordinates => pathFor({ type: "Polygon", coordinates }, project))
  const lines = (coordinates: Position[][]) =>
    coordinates
      .filter(near)
      .map(l => pathFor({ type: "LineString", coordinates: l }, project))
  const countries = feature(world, world.objects.countries).features
  const abroad = countries.filter(f => f.id !== "USA")
  const seamBand = lines(
    mesh(
      world,
      world.objects.countries,
      (a, b) => a !== b && (a.id === "USA" || b.id === "USA"),
    ).coordinates,
  )
  const home = feature(states, states.objects.states)
    .features.filter(f => near(positionsOf(f.geometry)))
    .map(f => pathFor(f.geometry, project))
  return {
    land: [...polygons(abroad.map(f => f.geometry)), ...home].join(""),
    lakes: polygons(
      feature(world, world.objects.lakes).features.map(f => f.geometry),
    ).join(""),
    borders: [
      ...lines(
        mesh(states, states.objects.states, (a, b) => a !== b).coordinates,
      ),
      ...lines(
        mesh(world, world.objects.countries, (a, b) => a !== b).coordinates,
      ),
    ].join(""),
    seam: seamBand.length
      ? polygons(
          countries.filter(f => f.id === "USA").map(f => f.geometry),
        ).join("")
      : "",
    seamBand: seamBand.join(""),
  }
}
