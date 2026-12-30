# Open Maps — Historical world atlas

**Status** · Design proposal. See the [implementation guide](../README.md) for the working feature set and data limitations. The initial renderer uses Leaflet and Canvas so the map remains usable with WebGL disabled.

## Product goal

Explore the world at any supported historical date. A reader should be able to follow a trade route from one port to another, zoom out to see the surrounding powers, then change the date without losing their place.

The first release is a continuously scrollable, illustrated physical world map. It should be useful and visually complete with all historical layers switched off. Later releases add dated territories, settlements and networks to the same map.

## Navigation

- Start with a flat world map in Web Mercator. Repeat the world east to west and constrain north to south movement to the projection's limits. Polar coverage and a globe view are future decisions.
- Support drag and touch panning with inertia, cursor-centered wheel zoom, pinch zoom, double-click zoom, keyboard navigation and visible zoom and reset controls.
- Animate movement to a selected location or territory. Let direct input interrupt the animation and respect reduced-motion preferences.
- Keep the map usable on small screens. Collapse detail panels so they leave the selected feature visible.
- Store the camera in the URL after movement settles. Include the year and active layers when available. Opening a shared link should restore the view.
- Keep geographic position and zoom stable when switching layers or scrubbing through time. Keep scroll gestures over the map dedicated to zoom.

## Cartography

Use a muted atlas palette with deep blue water, warm land, restrained relief and legible serif labels. Keep coastlines and rivers readable beneath translucent faction colors. Give selected features a distinct outline and provide text labels so color alone never conveys ownership or selection.

Draw the following layers from bottom to top. Each group can be styled independently.

| Group | Contents | First milestone |
| --- | --- | --- |
| Physical geography | Oceans, land, shaded relief, coastlines, lakes and rivers | 1 |
| Landscape detail | Bathymetry, forests, deserts and other land cover | 1, as data permits |
| Territories | Faction fills, borders and disputed areas | 2 |
| Networks | Roads, shipping lanes and trade routes | 3 |
| Places and events | Cities, settlements, monuments and battles | 2–3 |
| Labels and interaction | Geographic names, faction names, selection and focus | 1–3 |

Exclude modern political borders, roads and settlement labels from the physical style. Treat modern hydrography and land cover as approximations. Allow dated corrections for features such as changing coastlines and reservoirs.

### Detail by scale

| View | Prioritize |
| --- | --- |
| World | Continents, oceans and major powers |
| Continental | Mountain ranges, large rivers, kingdoms and capitals |
| Regional | Provinces, cities, ports and major trade corridors |
| Local | Settlements, forts, road segments and archaeological sites where documented |

Fade details in as space becomes available. Rank labels by importance, suppress collisions and avoid duplicate labels at tile edges. Tune zoom thresholds with real data. Set the maximum useful zoom according to source resolution.

## Proposed stack

| Component | Choice | Role |
| --- | --- | --- |
| Browser application | TypeScript, React, Vite | Build the application shell, controls, timeline and detail panels. Keep one map instance mounted across UI changes. |
| Renderer | [MapLibre GL JS](https://maplibre.org/projects/gl-js/) | Render vector and raster tiles, place labels and handle camera movement and feature selection. |
| Tile delivery | [PMTiles](https://docs.protomaps.com/) on static storage or a CDN | Fetch visible tiles through HTTP range requests. Publish versioned archives and configure CORS for cross-origin hosting. |
| Physical data | [Natural Earth](https://www.naturalearthdata.com/) and selected [OpenStreetMap](https://www.openstreetmap.org/copyright) features | Start with generalized world geography. Add finer regional detail where needed. |
| Relief | Elevation tiles and hillshading | Show terrain at a readable contrast. Select the elevation source after checking coverage, resolution and redistribution rights. |
| Offline processing | GDAL and [Tippecanoe](https://github.com/felt/tippecanoe) | Normalize source geometry, simplify by zoom and build tile archives. |
| Historical storage | PostgreSQL with PostGIS | Manage dated geometries, spatial queries and provenance as the collection grows. Export tiles for the browser. |
| Optional rendering | [deck.gl](https://deck.gl/) and custom GLSL shaders | Evaluate for dense animated routes or effects when the standard map layers fall short. |

The first milestone can run from a static host. Defer the database, additional rendering libraries and custom shaders until a feature needs them. Keep per-frame camera updates inside the renderer to avoid React work on every frame.

## Historical data and time

Evaluate [Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria) for political territories and [Pleiades](https://pleiades.stoa.org/) for ancient places. Check coverage, attribution, licensing and redistribution terms for each source before publishing. Record the source version and transformation steps for each export.

Use stable entity IDs across time. Store names, geometry, affiliations and route segments as dated records so each can change independently. Each record needs a unique ID, entity ID, validity interval, source references and an indication of uncertainty. Map features also carry a geometry, feature type and display priority.

- Use inclusive start years and exclusive end years. Use astronomical year numbering internally, with year 0 shown as 1 BCE and year 1 as 1 CE.
- Distinguish an open-ended interval from an unknown date. Show gaps in coverage and approximate borders explicitly. Allow overlapping claims without implying exclusive control.
- Preserve city identity across renames and changes of allegiance. Connect routes to places by ID and store the actual path and transport mode for each segment.
- Keep physical tiles resident while changing the year. Filter small historical datasets locally. For larger collections, load tiles by region and time range, then filter to the selected year. Ignore stale responses after rapid scrubbing.
- Crossfade documented snapshots where helpful. Avoid implying precise intermediate boundaries when the sources only provide snapshots.

## Delivery and acceptance

### 1. Physical map foundation

- Load a full-screen physical map on desktop and mobile with no modern political or street overlays.
- Pan across the antimeridian in both directions without a jump or visible seam. Zoom from the world to a region and back using mouse, keyboard and touch.
- Verify that relief, water and labels remain readable at each scale. Check a dense coastline, an island chain and a mountain range.
- Reload a shared URL and recover the same camera. Verify that navigation can be interrupted and reduced motion works.
- Inspect network requests on the deployment host. Confirm partial archive responses and verify that the browser does not download the full global archive at startup.

### 2. Historical atlas

- Demonstrate a documented sample region across at least two dates with changing territories, historical city names and a timeline.
- Select a faction or city to inspect its dates, sources and uncertainty. Change the year without resetting the camera or reloading the physical map.
- Test the BCE/CE transition, interval boundaries, missing coverage and rapid timeline changes.

### 3. Trade and events

- Follow a dated route across multiple settlements and distinguish land, river and sea segments.
- Toggle routes and events independently. Select a segment or event to inspect its evidence.
- Check that routes crossing the antimeridian follow the intended path and that animation respects reduced motion.

## Performance targets

Aim for a first interactive view within 3 seconds on a cold broadband load and 60 frames per second during ordinary desktop navigation. These are proposed targets pending a prototype.

Measure the first view when the visible physical map has drawn and accepts input. Record browser, device, viewport, network conditions, transferred bytes and cache state. Profile a repeatable pan and zoom sequence on desktop and a midrange phone, including frame times and memory use. Repeat with dense historical layers before deciding whether extra rendering infrastructure is warranted.

## Design references

Study [Chronica Mundi](https://chronicamaps.com/) for layer controls, [TimeMap](https://www.oldmapsonline.org/en/history/about-timemap) for date-based exploration, [ORBIS](https://orbis.stanford.edu/) for transport networks and [MapLibre camera examples](https://maplibre.org/maplibre-gl-js/docs/examples/slowly-fly-to-a-location/) for animated navigation.
