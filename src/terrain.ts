import L from "leaflet";
import { nearest } from "./core.ts";
declare const __MAX_TILE__: number;
const worldZoom = () => Math.log2(Math.max(innerWidth, innerHeight) / 256);
const startZoom = () =>
  Math.min(7, Math.max(4.55, 1 + Math.log2(innerWidth / 86)));
export function terrain() {
  const map = L.map("map", {
    minZoom: worldZoom(),
    maxZoom: 7,
    zoomSnap: 0,
    zoomDelta: 0.5,
    wheelPxPerZoomLevel: 115,
    zoomControl: false,
    worldCopyJump: true,
    preferCanvas: true,
    maxBounds: [
      [-85.051, -1e6],
      [85.051, 1e6],
    ],
    maxBoundsViscosity: 1,
  });
  const [z, lat, lon] = location.hash.slice(1).split("/").map(Number);
  if (
    [z, lat, lon].every(Number.isFinite) &&
    Math.abs(lat) < 85.052 &&
    Math.abs(lon) <= 180
  ) {
    map.setView([lat, lon], z + 1);
  } else map.setView([38, 19], startZoom());
  function go(y: number, x: number, z: number) {
    map.stop();
    const point: L.LatLngTuple = [y, nearest(x, map.getCenter().lng)];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      map.setView(point, z, { animate: false });
    else map.flyTo(point, z, { duration: 0.8 });
  }
  map.on("moveend", () => {
    const c = map.getCenter().wrap();
    history.replaceState(
      null,
      "",
      "#" +
        (map.getZoom() - 1).toFixed(2) +
        "/" +
        c.lat.toFixed(3) +
        "/" +
        c.lng.toFixed(3),
    );
  });
  map.on("resize", () => map.setMinZoom(worldZoom()));
  L.control.scale({ imperial: false }).addTo(map);
  const options = {
    tileSize: 512,
    zoomOffset: -1,
    minNativeZoom: 1,
    maxNativeZoom: __MAX_TILE__ + 1,
    maxZoom: 7,
  };
  L.tileLayer((document.querySelector("#base") as HTMLImageElement).src, {
    ...options,
    maxNativeZoom: 1,
  }).addTo(map);
  L.tileLayer("t/{z}/{x}/{y}.webp", {
    ...options,
    attribution:
      '<a href="https://www.naturalearthdata.com/">Natural Earth</a>',
  }).addTo(map);
  document.getElementById("world")!.onclick = () => go(15, 10, worldZoom());
  document.getElementById("home")!.onclick = () => go(38, 19, startZoom());
  document.getElementById("plus")!.onclick = () => map.zoomIn(1);
  document.getElementById("minus")!.onclick = () => map.zoomOut(1);
  return { map, go };
}
export const Grid = L.GridLayer.extend({
  createTile({ x, y, z }: L.Coords) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 256;
    const ctx = tile.getContext("2d")!;
    ctx.strokeStyle = "rgba(27,48,53,.22)";
    for (let i = -180; i < 180; i += 10) {
      const point = L.CRS.EPSG3857.latLngToPoint(
        L.latLng(Math.max(-80, Math.min(i, 80)), i),
        z,
      );
      const a = point.x - x * 256,
        b = point.y - y * 256;
      ctx.moveTo(a, 0);
      ctx.lineTo(a, 256);
      if (Math.abs(i) <= 80) {
        ctx.moveTo(0, b);
        ctx.lineTo(256, b);
      }
    }
    ctx.stroke();
    return tile;
  },
});
