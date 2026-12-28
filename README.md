# Open Maps

Explore six historical snapshots from 200 BCE to 300 CE. Drag to pan, scroll or pinch to zoom, and use the bottom timeline to change dates. Select a territory or city to inspect it. The layers menu includes a physical view (disable territories and cities), style presets, a grid and two sample trade connections.

## Run locally

Use Node.js 22.18+ or 24 LTS and npm.

```sh
npm ci
npm run dev
```

The repository includes global relief tiles through XYZ zoom 3. This compact set covers the world and becomes softer at regional zoom. For the preview's full resolution, generate zooms 4 and 5 before starting Vite or building. Use Python 3.12+ in a virtual environment.

```sh
python3 -m pip install -r tools/requirements.txt
npm run tiles
```

## Verify and deploy

```sh
npm test
npm run build
python3 -m playwright install chromium-headless-shell
npm run test:browser
```

The browser test requires the Python dependencies above and Chromium system libraries. It serves the built application on loopback. Publish the contents of `dist/` on a static host. Preserve the relative directory structure and revalidate HTML and data on release.

## Extend the atlas

- `src/core.ts` defines the date convention, shareable state and layer lifecycle. A record is active from its start year up to but excluding its end year. Astronomical year 0 displays as 1 BCE.
- `src/main.ts` connects the controls to the layer manager. Register a layer with a unique ID, default visibility and menu label. Dated layers refresh when the year changes. A hidden layer must remove its features and cancel outstanding work.
- `src/terrain.ts` owns the Leaflet camera and relief tiles. Coordinates in data are longitude then latitude. The renderer converts to Leaflet's latitude then longitude. URL zoom follows the original 512 px tile convention.
- `src/labels.ts` culls offscreen labels and handles collisions in screen space. Earlier entries have priority within each group. `src/vectors.ts` draws GeoJSON with Canvas. Files are loaded by date and superseded requests are cancelled.
- Add dated cities and trade segments in `src/data/`. Keep entity identifiers stable across changes. To add a snapshot, update the year lists in `tools/history.py` and `src/core.ts`, regenerate history and run the tests.

See the [map specification](docs/map-specification.md) for the longer-term design. This implementation uses TypeScript, Vite, Leaflet and static files. WebGL and a database are optional future work.

## Data and limits

- [Natural Earth](https://www.naturalearthdata.com/) supplies public-domain Natural Earth II shaded relief and major river centerlines at 1:50m. `python3 tools/tiles.py` reprojects and recolors the relief. `python3 tools/rivers.py` filters and simplifies rivers. Modern geography approximates ancient conditions.
- [Cliopatria, Seshat Global History Databank](https://github.com/Seshat-Global-History-Databank/cliopatria/tree/04b4e06bb4cce4f4834a057efbd23d4453619256) supplies polity boundaries under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Dataset paper](https://doi.org/10.1038/s41597-025-04516-9). `python3 tools/history.py` selects polity records at six dates, converts inclusive historical dates to half-open astronomical intervals, simplifies geometries and rounds coordinates. Empty regions can indicate missing coverage. Borders are approximate and adjacent polygons may have gaps or overlaps.
- Cities, names and display intervals are illustrative. The example sea and river paths are schematic, based on the connections described in [The Eastern Trade Network of Ancient Rome](https://www.worldhistory.org/article/1761/the-eastern-trade-network-of-ancient-rome/). Their dates are demonstration windows. The atlas does not infer events or interpolate missing years.
- Import scripts check source archive hashes and cache downloads under `.cache/`. Run them from the repository root.
