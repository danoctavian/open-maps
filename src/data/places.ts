import type { HistoricalRecord } from "../core.ts";
export type Place = HistoricalRecord<[number, number]> & {
  kind: "city" | "region" | "water";
  min: number;
};
function city(
  name: string,
  x: number,
  y: number,
  start = -199,
  end = 301,
  entity = name,
): Place {
  return {
    entity,
    id: entity + "-" + start,
    name,
    geometry: [x, y],
    start,
    end,
    source: "Illustrative city sample",
    kind: "city",
    min: 2.6,
  };
}
export const cities = [
  city("Rome", 12.49, 41.89),
  city("Alexandria", 29.92, 31.2),
  city("Athens", 23.73, 37.98),
  city("Carthage", 10.32, 36.85, -199, -145),
  city("Carthage", 10.32, 36.85, -28),
  city("Byzantium", 28.98, 41.01),
  city("Jerusalem", 35.23, 31.78, -199, 135),
  city("Aelia Capitolina", 35.23, 31.78, 135, 301, "Jerusalem"),
  city("Massalia", 5.37, 43.3),
  city("Gades", -6.29, 36.53),
  city("Londinium", -0.09, 51.51, 50),
  city("Antioch", 36.16, 36.2),
  city("Syracuse", 15.29, 37.07),
  city("Ephesus", 27.34, 37.94),
  city("Memphis", 31.25, 29.85),
  city("Petra", 35.44, 30.33),
  city("Taxila", 72.83, 33.75),
  city("Pataliputra", 85.15, 25.61),
  city("Chang’an", 108.94, 34.26),
  city("Ostia", 12.29, 41.75),
  city("Coptos", 32.82, 26),
  city("Puteoli", 14.12, 40.82),
  city("Merv", 62.18, 37.66),
  city("Samarkand", 66.98, 39.65),
];
const geography: [string, number, number, boolean?, number?][] = [
  ["Europe", 16, 49],
  ["Africa", 17, 12],
  ["Asia", 90, 48],
  ["North America", -102, 45],
  ["South America", -60, -14],
  ["Australia", 134, -25],
  ["Antarctica", 15, -76],
  ["Mediterranean Sea", 18, 33.6, true, 3.4],
  ["Black Sea", 34, 43.4, true, 3.6],
  ["Atlantic Ocean", -34, 20, true],
  ["Indian Ocean", 77, -20, true],
  ["Pacific Ocean", -153, 5, true],
  ["Sahara", 10, 25, false, 3],
  ["Arabia", 45, 23, false, 3],
  ["Caspian Sea", 51, 42, true, 5],
  ["Himalayas", 85, 30, false, 3],
  ["Gobi", 104, 43, false, 3],
  ["Amazonia", -62, -5, false, 3],
  ["Caribbean Sea", -75, 15, true, 3.5],
];
export const regions: Place[] = geography.map(([name, x, y, water, min]) => ({
  id: name,
  entity: name,
  name,
  start: -Infinity,
  end: Infinity,
  geometry: [x, y],
  source: "Atlas",
  kind: water ? "water" : "region",
  min: min ?? 0,
}));
