# World map in 1500 CE

Open `/1500.html`. Turn on **Trade routes** and choose **Indian Ocean** to inspect the crossing between Malindi and Calicut. The city markers, paths and territorial records belong to this overlay only.

## Build and verify

From the repository root, after installing the dependencies in the main README, run these steps in order. The regular build resets the output directory. Both overlay builds add files alongside the atlas.

```sh
npm run build
npx tsc -p overlays --noEmit
npx vite build --config overlays/vite.config.js
npx vite build --config overlays/1500/vite.config.js
python3 overlays/1500/test.py
```

## Sources and limitations

Run `python3 overlays/1500/import.py` from the repository root to regenerate the 136 polity records from [Seshat’s Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria/tree/04b4e06bb4cce4f4834a057efbd23d4453619256), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The importer selects records covering 1500, removes enclosing parentheses from names, simplifies and rounds geometry and limits display intervals to that year. Borders are approximate. Records can overlap or leave gaps.

The 58 settlement markers use illustrative positions and familiar place names. The sea route sketches the connection between Malindi and Calicut used by Cabral’s expedition in 1500. Its waypoints are illustrative. See [James Hancock, World History Encyclopedia](https://www.worldhistory.org/article/2025/the-portuguese-conquest-of-india/). The shared Natural Earth terrain and rivers reflect modern geography.
