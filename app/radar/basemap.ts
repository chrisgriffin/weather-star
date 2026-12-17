import type { Geometry, Position } from "geojson"
import { feature, mesh } from "topojson-client"
import type { GeometryCollection, Topology } from "topojson-specification"

import type { Location } from "../weather/location"
import type { ScreenSize } from "../screen-size"
import { MAP, projector, ZOOM } from "./map"

export interface Basemap {
  /** The states filled: the land. */
  land: string
  /** The lines between states. */
  borders: string
}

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

/**
 * The map under the radar: the US states from `us-atlas` (Census
 * boundaries, 1:10m), projected onto the radar's grid around `center`.
 * Loaded on demand, so the other screens never pay for it.
 */
export async function loadBasemap(
  center: Location,
  map: ScreenSize = MAP,
): Promise<Basemap> {
  const { default: atlas } = await import("us-atlas/states-10m.json")
  const topology = atlas as unknown as States
  const { project } = projector(center, ZOOM, map)
  const states = feature(topology, topology.objects.states)
  const borders = mesh(topology, topology.objects.states, (a, b) => a !== b)
  return {
    land: states.features
      .filter(f => nearMap(project, positionsOf(f.geometry), map))
      .map(f => pathFor(f.geometry, project))
      .join(""),
    borders: borders.coordinates
      .filter(l => nearMap(project, l, map))
      .map(l => pathFor({ type: "LineString", coordinates: l }, project))
      .join(""),
  }
}
