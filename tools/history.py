import json
from pathlib import Path
import ijson
import shapely
from shapely.geometry import shape
from source import source

revision = '04b4e06bb4cce4f4834a057efbd23d4453619256'
archive = source('clio.zip', f'https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/{revision}/cliopatria.geojson.zip',
                 '20d8e38baf8ea958d149883bc9b8e10f72c703bfdc79cb655b4fe16534c2f003')
samples = {year: [] for year in [-199, -99, 1, 100, 200, 300]}
def year(raw):
    return raw + 1 if raw < 0 else raw

with archive.open('cliopatria.geojson') as data:
    for index, feature in enumerate(ijson.items(data, 'features.item', use_float=True)):
        p = feature['properties']
        if p['Type'] != 'POLITY' or not feature['geometry']:
            continue
        start, end = year(p['FromYear']), year(p['ToYear']) + 1
        for date, rows in samples.items():
            if start <= date < end:
                geo = shape(feature['geometry']).simplify(.075)
                if geo.is_empty:
                    continue
                rows.append(dict(id=f'clio-{index}', entity=p['Wikidata'] or p['Name'],
                    name=p['Name'], start=start, end=end, source='Cliopatria',
                    geometry=json.loads(shapely.to_geojson(shapely.set_precision(geo,.001,mode='pointwise')))))
out = Path('public/history')
out.mkdir(exist_ok=True,parents=True)
for date, rows in samples.items():
    print(date, len(rows), [r['name'] for r in rows if 'Roman' in r['name']])
    (out / f'{date}.json').write_text(json.dumps(rows, separators=(',',':')))
