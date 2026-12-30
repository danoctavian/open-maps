import type L from "leaflet";
import { active, nearest } from "./core.ts";
import type { Place } from "./data/places.ts";

// Only visible, non-overlapping labels enter the DOM. Input order sets priority.
export function labels(map: L.Map, select: (place: Place) => void) {
  const host = document.getElementById("labels")!;
  const groups = new Map<string, Place[]>();
  const markers = new Map<string, HTMLElement>();
  const context = document.createElement("canvas").getContext("2d")!;
  let frame = 0;
  function render() {
    frame = 0;
    const { lng, lat } = map.getCenter().wrap();
    document.querySelector("footer")!.textContent =
      Math.abs(lat).toFixed(2) +
      "° " +
      (lat < 0 ? "S" : "N") +
      "   " +
      Math.abs(lng).toFixed(2) +
      "° " +
      (lng < 0 ? "W" : "E");
    const seen = new Set<string>();
    const cells = new Set<string>();
    const zoom = map.getZoom() - 1;
    const center = map.getCenter().lng;
    const obstacles = Array.from(
      document.querySelectorAll(".panel:not([hidden])"),
    ).map((el) => el.getBoundingClientRect());
    for (const items of groups.values())
      for (const item of items) {
        if (zoom < item.min) continue;
        const [lon, lat] = item.geometry;
        const { x, y } = map.latLngToContainerPoint([
          lat,
          nearest(lon, center),
        ]);
        if (x < 0 || y < 30 || x > innerWidth || y > innerHeight - 20) continue;
        const city = item.kind === "city";
        context.font = city ? "18px Georgia" : "22px Georgia";
        const half =
          context.measureText(item.name).width / 2 +
          (city ? 9 : item.name.length * 3);
        if (
          x < half ||
          x + half > innerWidth ||
          obstacles.some(
            (r) =>
              x + half > r.left &&
              x - half < r.right &&
              y + 15 > r.top &&
              y - 32 < r.bottom,
          )
        )
          continue;
        const keys = [];
        for (
          let a = Math.floor((x - half) / 16);
          a <= Math.floor((x + half) / 16);
          a++
        )
          for (
            let b = Math.floor((y - 28) / 12);
            b <= Math.floor((y + 10) / 12);
            b++
          )
            keys.push(a + ":" + b);
        if (keys.some((k) => cells.has(k))) continue;
        keys.forEach((k) => cells.add(k));
        let el = markers.get(item.id);
        if (!el) {
          el = document.createElement(city ? "button" : "span");
          el.textContent = item.name;
          el.className = city
            ? "city"
            : item.kind === "water"
              ? "area water"
              : "area";
          if (city) el.onclick = () => select(item);
          host.append(el);
          markers.set(item.id, el);
        }
        el.style.left = x + "px";
        el.style.top = y + "px";
        seen.add(item.id);
      }
    for (const [id, el] of markers)
      if (!seen.has(id)) {
        el.remove();
        markers.delete(id);
      }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  map.on("move resize zoomend", schedule);
  function layer(key: string, items: Place[]) {
    return {
      dated: true,
      show(year: number) {
        groups.set(
          key,
          items.filter((p) => active(p, year)),
        );
        schedule();
      },
      hide() {
        groups.delete(key);
        schedule();
      },
    };
  }
  return { layer, schedule };
}
