import L from "leaflet";
import type {
  Polygon,
  MultiPolygon,
  GeometryCollection,
  Geometry,
} from "geojson";
import { active, type HistoricalRecord, type Layer } from "./core.ts";
import { routes } from "./data/routes.ts";

export type Territory = HistoricalRecord<Polygon | MultiPolygon>;
export interface Details {
  title: string;
  kind: string;
  note: string;
  link?: string;
  source?: string;
}
export const clio =
  "https://github.com/Seshat-Global-History-Databank/cliopatria";
function color(name: string) {
  if (name === "Q2277" || name === "Q17167") return "#a03b2a";
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return [
    "#9b412f",
    "#2a7556",
    "#755095",
    "#9b6b27",
    "#256686",
    "#bd4d76",
    "#6d7732",
  ][Math.abs(hash) % 7];
}
// Draw the adjacent copies as well, so vectors stay aligned across the date line.
function copies(
  geometry: Geometry,
  style: L.PathOptions,
  onClick?: () => void,
) {
  return [-360, 0, 360].map((offset) => {
    const layer = L.geoJSON(geometry, {
      style,
      interactive: !!onClick,
      coordsToLatLng: ([x, y]) => L.latLng(y, x + offset),
    });
    if (onClick) layer.on("click", onClick);
    return layer;
  });
}
export function vectors(
  map: L.Map,
  select: (d: Details) => void,
  report: (id: string, message: string) => void,
) {
  function remote<T>(
    id: string,
    url: (year: number) => string,
    draw: (records: T) => L.Layer[],
  ): Layer {
    const group = L.featureGroup().addTo(map);
    let request: AbortController | undefined;
    function hide() {
      request?.abort();
      group.clearLayers();
      report(id, "");
    }
    return {
      dated: id === "territories",
      hide,
      async show(year) {
        hide();
        const current = (request = new AbortController());
        try {
          const response = await fetch(url(year), { signal: current.signal });
          if (!response.ok) throw Error(String(response.status));
          const data = (await response.json()) as T;
          if (!current.signal.aborted) {
            draw(data).forEach((l) => group.addLayer(l));
            if (id === "territories") group.bringToBack();
            trade.bringToFront();
          }
        } catch (error) {
          if (!current.signal.aborted) {
            console.error(error);
            report(id, "Could not load " + id + ". Toggle the layer to retry.");
          }
        }
      },
    };
  }
  const territories = remote<Territory[]>(
    "territories",
    (year) => "history/" + year + ".json",
    (rows) =>
      rows.flatMap((row) => {
        const tint = color(row.entity);
        return copies(
          row.geometry,
          { color: tint, weight: 1.75, fillColor: tint, fillOpacity: 0.27 },
          () =>
            select({
              title: row.name,
              kind: "Territory",
              note: "Approximate extent at the selected date. Coverage varies by region.",
              source: row.source,
              link: clio,
            }),
        );
      }),
  );
  const rivers = remote<GeometryCollection>(
    "rivers",
    () => "rivers.json",
    (geo) => copies(geo, { weight: 1.2, color: "#326b89", opacity: 0.8 }),
  );
  const trade = L.featureGroup().addTo(map);
  const routeLayer: Layer = {
    dated: true,
    hide() {
      trade.clearLayers();
    },
    show(year) {
      trade.clearLayers();
      for (const r of routes.filter((r) => active(r, year))) {
        const line = copies(
          r.geometry,
          {
            weight: 4,
            color: r.mode === "sea" ? "#ffde8a" : "#77370f",
            dashArray: "8 7",
          },
          () =>
            select({
              title: r.name,
              kind: r.mode + " route",
              note: "Illustrative path and date range. Stops are based on the eastern Roman trade network.",
              source: r.source,
              link: "https://www.worldhistory.org/article/1761/the-eastern-trade-network-of-ancient-rome/",
            }),
        );
        line.forEach((l) => trade.addLayer(l));
      }
    },
  };
  return { territories, rivers, routeLayer };
}
