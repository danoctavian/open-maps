import L from "leaflet";
import { nearest, type Layer } from "../src/core.ts";
import type { Place } from "../src/data/places.ts";
import type { Details } from "../src/vectors.ts";

type Position = [longitude: number, latitude: number];
export type SeaRoute = Required<Pick<Details, "note" | "link" | "source">> & {
  name: string;
  path: Position[];
};
export type OverlayPack = {
  year: number;
  cities: [name: string, ...Position][];
  routes: SeaRoute[];
  views: [name: string, ...Position, zoom: number][];
};
export function places(pack: OverlayPack): Place[] {
  return pack.cities.map(([name, x, y]) => ({
    id: pack.year + "-" + name,
    entity: name,
    name,
    start: pack.year,
    end: pack.year + 1,
    geometry: [x, y],
    kind: "city",
    min: 2,
    source: "Illustrative city sample",
  }));
}
// Unwrap each leg relative to the preceding waypoint to cross the Pacific.
export function routeLayer(
  map: L.Map,
  pack: OverlayPack,
  select: (d: Details) => void,
): Layer {
  const group = L.featureGroup();
  for (const { name, path, ...details } of pack.routes) {
    let last = path[0][0];
    const points = path.map(([x, y]) => [(last = nearest(x, last)), y]);
    for (const shift of [-360, 0, 360]) {
      const line = L.polyline(
        points.map(([x, y]) => [y, x + shift] as L.LatLngTuple),
        { color: "#ffdd87", weight: 4, dashArray: "10 6" },
      );
      line.on("click", () =>
        select({ ...details, title: name, kind: "Sea route" }),
      );
      group.addLayer(line);
    }
  }
  return { show: () => group.addTo(map), hide: () => group.remove() };
}
