// Domain state has no dependency on the renderer or the DOM.
export interface Period {
  start: number;
  end: number;
}
export interface HistoricalRecord<G> extends Period {
  id: string;
  entity: string;
  name: string;
  source: string;
  geometry: G;
}
export const active = (p: Period, year: number) =>
  p.start <= year && year < p.end;
export const formatYear = (year: number) =>
  year > 0 ? year + " CE" : 1 - year + " BCE";
export const years = [-199, -99, 1, 100, 200, 300] as const;
export const themes = ["Relief", "Parchment", "Muted"] as const;
export const layerDefaults = {
  territories: true,
  cities: true,
  regions: true,
  rivers: true,
  routes: false,
  grid: false,
};
export type LayerId = keyof typeof layerDefaults;
export type State = {
  year: number;
  theme: (typeof themes)[number];
  layers: Record<LayerId, boolean>;
};
export const layerIds = Object.keys(layerDefaults) as LayerId[];
export function parseState(search: string): State {
  const params = new URLSearchParams(search);
  const year = years.find((y) => String(y) === params.get("year")) ?? 100;
  const theme = themes.find((t) => t === params.get("theme")) ?? themes[0];
  const layers = { ...layerDefaults };
  const list = params.get("layers")?.split(",");
  if (list) for (const id of layerIds) layers[id] = list.includes(id);
  return { year, theme, layers };
}
export function serialize(s: State) {
  return new URLSearchParams({
    year: String(s.year),
    theme: s.theme,
    layers: layerIds.filter((id) => s.layers[id]).join(","),
  }).toString();
}
export function nearest(lng: number, center: number) {
  return lng + 360 * Math.round((center - lng) / 360);
}
export interface Layer {
  show(year: number): void;
  hide(): void;
  dated?: boolean;
}
export class LayerManager {
  private registry = new Map<LayerId, Layer>();
  private last?: State;
  register(id: LayerId, layer: Layer) {
    if (this.registry.has(id)) throw Error("Duplicate layer " + id);
    this.registry.set(id, layer);
  }
  update(state: State) {
    for (const [id, layer] of this.registry) {
      if (!state.layers[id]) {
        if (this.last?.layers[id]) layer.hide();
      } else if (
        !this.last?.layers[id] ||
        (layer.dated && this.last.year !== state.year)
      ) {
        layer.show(state.year);
      }
    }
    this.last = { ...state, layers: { ...state.layers } };
  }
}
