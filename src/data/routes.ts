import type { HistoricalRecord } from "../core.ts";
import type { LineString } from "geojson";
export type Route = HistoricalRecord<LineString> & {
  from: string;
  to: string;
  mode: "sea" | "river";
};
export const routes: Route[] = [
  {
    id: "egypt-sea",
    entity: "eastern-trade",
    name: "Puteoli to Alexandria",
    from: "Puteoli",
    to: "Alexandria",
    mode: "sea",
    start: 1,
    end: 201,
    source: "World History Encyclopedia",
    geometry: {
      type: "LineString",
      coordinates: [
        [14.12, 40.82],
        [14, 40],
        [15.64, 38.25],
        [15.7, 37.9],
        [19, 35.6],
        [25, 33.7],
        [29.92, 31.2],
      ],
    },
  },
  {
    id: "egypt-river",
    entity: "eastern-trade",
    name: "Alexandria to Coptos",
    from: "Alexandria",
    to: "Coptos",
    mode: "river",
    start: 1,
    end: 201,
    source: "World History Encyclopedia",
    geometry: {
      type: "LineString",
      coordinates: [
        [29.92, 31.2],
        [31.25, 30],
        [30.8, 28.2],
        [31.2, 27.2],
        [32.15, 26.2],
        [32.82, 26],
      ],
    },
  },
];
