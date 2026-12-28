import "leaflet/dist/leaflet.css";
import "../src/style.css";
import "./overlay.css";
import {
  LayerManager,
  layerIds,
  formatYear,
  themes,
  parseState,
  serialize,
  type LayerId,
  type State,
} from "../src/core.ts";
import { terrain, Grid } from "../src/terrain.ts";
import { labels } from "../src/labels.ts";
import { regions } from "../src/data/places.ts";
import { vectors, clio, type Details } from "../src/vectors.ts";
import { places, routeLayer, type OverlayPack } from "./library.ts";

// The page selects the snapshot. Its year never enters the ancient timeline.
export function mount(pack: OverlayPack) {
  const $ = <T extends HTMLElement = HTMLElement>(id: string) =>
    document.getElementById(id) as T;
  const state = { ...parseState(location.search), year: pack.year };
  const { map, go } = terrain();
  const layers = new LayerManager();
  const menu = $<HTMLDetailsElement>("layers");
  const info = $("info");
  const date = formatYear(pack.year);
  document.querySelector("output")!.textContent = date;
  const names: Record<LayerId, string> = {
    territories: "Territories",
    cities: "Cities",
    regions: "Place names",
    rivers: "Major rivers",
    routes: "Trade routes",
    grid: "Grid lines",
  };
  function close() {
    info.hidden = true;
    view.schedule();
  }
  function select(d: Details) {
    menu.open = false;
    info.hidden = false;
    info.querySelector("small")!.textContent = d.kind + " · " + date;
    info.querySelector("h2")!.textContent = d.title;
    info.querySelector("p")!.textContent = d.note;
    const link = info.querySelector("a")!;
    link.hidden = !d.link;
    link.href = d.link ?? "";
    link.textContent = d.source ?? "";
    view.schedule();
  }
  const view = labels(map, (p) => {
    select({
      title: p.name,
      kind: "City",
      note: "Selected settlement in this snapshot. Locations and names are approximate.",
    });
    go(p.geometry[1], p.geometry[0], Math.min(7, map.getZoom() + 1));
  });
  const errors = new Map<string, string>();
  const { territories, rivers } = vectors(map, select, (id, msg) => {
    if (msg) errors.set(id, msg);
    else errors.delete(id);
    const status = document.querySelector<HTMLElement>("[role=status]")!;
    status.textContent = [...errors.values()].join(" ");
    status.hidden = !errors.size;
  });
  const grid = new Grid();
  layers.register("territories", territories);
  layers.register("rivers", rivers);
  layers.register("cities", view.layer("cities", places(pack)));
  layers.register("regions", view.layer("regions", regions));
  layers.register("routes", routeLayer(map, pack, select));
  layers.register("grid", {
    show: () => grid.addTo(map),
    hide: () => grid.remove(),
  });
  function update() {
    close();
    document.body.dataset.theme = state.theme;
    layers.update(state);
    $("routeHint").hidden = !state.layers.routes;
    $("routeHint").textContent =
      "Illustrative paths: " + pack.routes.map((r) => r.name).join(", ");
    history.replaceState(null, "", "?" + serialize(state) + location.hash);
  }
  for (const id of layerIds) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.id = id;
    input.checked = state.layers[id];
    input.onchange = () => {
      state.layers[id] = input.checked;
      update();
    };
    label.append(input, names[id]);
    $("options").append(label);
  }
  const theme = $<HTMLSelectElement>("theme");
  for (const name of themes) theme.add(new Option(name, name));
  theme.value = state.theme;
  theme.onchange = () => {
    state.theme = theme.value as State["theme"];
    update();
  };
  const views = $<HTMLSelectElement>("views");
  for (const [i, [name]] of pack.views.entries())
    views.add(new Option(name, String(i)));
  views.onchange = () => {
    if (views.value === "") return;
    const [, x, y, z] = pack.views[Number(views.value)];
    close();
    menu.open = false;
    go(y, x, z);
    views.value = "";
  };
  $("sources").onclick = () =>
    select({
      kind: "Atlas",
      title: "About this snapshot",
      note: "Seshat’s Cliopatria provides simplified polity boundaries. Records overlap and some regions lack coverage. Natural Earth shows modern terrain. City markers and route paths are illustrative.",
      link: clio,
      source: "Cliopatria · CC BY 4.0",
    });
  $("close").onclick = close;
  menu.ontoggle = () => view.schedule();
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      menu.open = false;
      close();
    }
  });
  map.on("mousedown", () => {
    menu.open = false;
  });
  map.attributionControl.addAttribution(
    '<a href="' +
      clio +
      '">Cliopatria</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>',
  );
  update();
}
