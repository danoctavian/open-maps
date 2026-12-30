import "leaflet/dist/leaflet.css";
import "./style.css";
import {
  active,
  LayerManager,
  layerIds,
  formatYear,
  years,
  themes,
  parseState,
  serialize,
  type LayerId,
  type State,
} from "./core.ts";
import { terrain, Grid } from "./terrain.ts";
import { cities, regions } from "./data/places.ts";
import { routes } from "./data/routes.ts";
import { labels } from "./labels.ts";
import { vectors, clio, type Details } from "./vectors.ts";

const $ = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const state = parseState(location.search);
const { map, go } = terrain();
const menu = $<HTMLDetailsElement>("layers");
const info = $("info");
const timeline = $<HTMLInputElement>("year");
const manager = new LayerManager();
function close() {
  info.hidden = true;
  labelsView.schedule();
}
function select(detail: Details) {
  menu.open = false;
  info.hidden = false;
  info.querySelector("small")!.textContent =
    detail.kind + " · " + formatYear(state.year);
  info.querySelector("h2")!.textContent = detail.title;
  info.querySelector("p")!.textContent = detail.note;
  const link = info.querySelector("a")!;
  link.hidden = !detail.link;
  link.href = detail.link ?? "";
  link.textContent = detail.source ?? "";
  labelsView.schedule();
}
const labelsView = labels(map, (p) => {
  select({
    title: p.name,
    kind: "City",
    note: "Sample settlement with approximate location and display dates. City coverage is illustrative.",
  });
  go(p.geometry[1], p.geometry[0], Math.min(7, map.getZoom() + 1));
});
const errors = new Map<string, string>();
const { territories, rivers, routeLayer } = vectors(map, select, (id, msg) => {
  if (msg) errors.set(id, msg);
  else errors.delete(id);
  const status = document.querySelector<HTMLElement>("[role=status]")!;
  status.textContent = [...errors.values()].join(" ");
  status.hidden = !errors.size;
});
const grid = new Grid();
manager.register("territories", territories);
manager.register("routes", routeLayer);
manager.register("cities", labelsView.layer("cities", cities));
manager.register("regions", labelsView.layer("regions", regions));
manager.register("rivers", rivers);
manager.register("grid", {
  show: () => grid.addTo(map),
  hide: () => grid.remove(),
});
const names: Record<LayerId, string> = {
  territories: "Territories",
  cities: "Historic cities",
  regions: "Place names",
  rivers: "Major rivers",
  routes: "Trade routes (demo)",
  grid: "Grid lines",
};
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
timeline.max = String(years.length - 1);
timeline.oninput = () => {
  state.year = years[timeline.valueAsNumber];
  update();
};
years.forEach((y, i) => {
  const btn = document.createElement("button");
  btn.textContent = formatYear(y);
  btn.onclick = () => {
    timeline.valueAsNumber = i;
    state.year = y;
    update();
  };
  $("ticks").append(btn);
});
function update() {
  close();
  document.body.dataset.theme = state.theme;
  timeline.valueAsNumber = years.findIndex((y) => y === state.year);
  const date = formatYear(state.year);
  timeline.setAttribute("aria-valuetext", date);
  document.querySelector("output")!.textContent = date;
  Array.from($("ticks").children).forEach((el, i) =>
    el.classList.toggle("active", years[i] === state.year),
  );
  $("routeHint").hidden = !state.layers.routes;
  $("routeHint").textContent = routes.some((r) => active(r, state.year))
    ? "Illustrative connections between Italy and Egypt."
    : "Route examples are available from 1 to 200 CE.";
  manager.update(state);
  history.replaceState(null, "", "?" + serialize(state) + location.hash);
}
$("sources").onclick = () =>
  select({
    kind: "Atlas",
    title: "About the data",
    note: "Natural Earth provides present-day physical geography. Borders are simplified snapshots from the Seshat Global History Databank. Blank areas may lack data. Cities and trade paths are examples.",
    link: clio,
    source: "Cliopatria · CC BY 4.0",
  });
$("close").onclick = close;
menu.ontoggle = () => labelsView.schedule();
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
