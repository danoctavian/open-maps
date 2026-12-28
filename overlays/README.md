# Snapshot overlays

Open `/1600.html` to explore 1600 CE. The root atlas and its timeline are independent. Switch on **Trade routes** in the layer menu and choose **Pacific crossing** in the region menu to follow the example route.

## Build and test

After `npm ci`, run `npm run dev` for both pages. For a static deployment run the following from the repository root in order. The first build resets `dist/`. The add-on build preserves the foundation files.

```sh
npm run build
npx tsc -p overlays --noEmit
npx vite build --config overlays/vite.config.js
python3 overlays/test.py
```

See the root README for browser dependencies. Use the same tile generation process for both pages.

## Add a snapshot

1. Create a folder under `overlays/` containing a typed `OverlayPack` and an entry module calling `mount(pack)`. The 1600 example includes cities, camera presets and a route. All positions are longitude then latitude.
2. Supply `public/history/<year>.json` using the existing territory schema. The directory uses astronomical years. `mount` pins the year to the pack, regardless of query parameters. The shared layer manager still controls visibility and the camera hash stays shareable.
3. Copy the add-on HTML shell to a separate entry, updating the title, year and module path. Include that entry in the add-on Vite config's input list. The original HTML, application, date picker and build configuration need no changes.

## 1600 sources

Run `python3 overlays/1600/import.py` from the repository root to regenerate the snapshot. It uses the foundation's pinned [Cliopatria release from the Seshat Global History Databank](https://github.com/Seshat-Global-History-Databank/cliopatria/tree/04b4e06bb4cce4f4834a057efbd23d4453619256) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It selects 103 polity records covering 1600, strips enclosing parentheses from labels, simplifies shapes and rounds coordinates. Records can overlap or omit territories. The snapshot does not resolve events within the year.

The 55 settlement markers are an illustrative selection with approximate positions and familiar place names. The Manila–Acapulco connection is based on [The Manila Galleon Trade](https://www.metmuseum.org/essays/the-manila-galleon-trade-1565-1815). Its waypoints are schematic. Natural Earth provides present-day relief and rivers.
