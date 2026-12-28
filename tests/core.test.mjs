import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  active,
  formatYear,
  LayerManager,
  parseState,
  serialize,
  nearest,
  years,
} from "../src/core.ts";
import { cities } from "../src/data/places.ts";
import { routes } from "../src/data/routes.ts";

test("BCE/CE transition and exclusive end dates", () => {
  assert.deepEqual([-1, 0, 1].map(formatYear), ["2 BCE", "1 BCE", "1 CE"]);
  assert.equal(active({ start: 0, end: 1 }, 0), true);
  assert.equal(active({ start: 0, end: 1 }, 1), false);
});
test("date, styles and disabled layers survive sharing", () => {
  for (const query of [
    "?layers=&theme=Muted&year=-99",
    "?layers=grid,rivers&theme=Parchment&year=300",
    "",
  ]) {
    const state = parseState(query);
    assert.deepEqual(parseState(serialize(state)), state);
  }
  assert.equal(parseState("?year=undefined").year, 100);
});
test("year changes only refresh visible historical layers", () => {
  const manager = new LayerManager();
  const state = parseState("");
  const log = [];
  for (const id of ["cities", "grid", "rivers"]) {
    manager.register(id, {
      dated: id === "cities",
      show: (y) => log.push([id, y]),
      hide: () => log.push([id, false]),
    });
  }
  manager.update(state);
  state.year = 200;
  manager.update(state);
  state.layers.cities = false;
  manager.update(state);
  state.year = 300;
  manager.update(state);
  assert.deepEqual(log, [
    ["cities", 100],
    ["rivers", 100],
    ["cities", 200],
    ["cities", false],
  ]);
});
test("date line uses the nearest copy in both directions", () => {
  assert.equal(nearest(-179, 179), 181);
  assert.equal(nearest(177, -177), -183);
});
test("all snapshots contain dated polygons, unique record IDs and valid route endpoints", () => {
  for (const y of years) {
    const rows = JSON.parse(readFileSync("public/history/" + y + ".json"));
    assert.ok(rows.length > 0);
    assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
    for (const row of rows) {
      assert.ok(active(row, y) && row.entity && row.name && row.source);
      assert.ok(["Polygon", "MultiPolygon"].includes(row.geometry.type));
    }
    const places = cities.filter((p) => active(p, y));
    assert.equal(new Set(places.map((p) => p.entity)).size, places.length);
    for (const route of routes.filter((r) => active(r, y))) {
      for (const [entity, i] of [
        [route.from, 0],
        [route.to, -1],
      ]) {
        assert.deepEqual(
          route.geometry.coordinates.at(i),
          places.find((p) => p.entity === entity).geometry,
        );
      }
    }
  }
});
