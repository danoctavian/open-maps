"""Generate this overlay only, using the foundation's pinned Cliopatria source."""
import json
from pathlib import Path
import sys
import ijson
import shapely
from shapely.geometry import shape

sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'tools'))
from source import source

revision = '04b4e06bb4cce4f4834a057efbd23d4453619256'
archive = source('clio.zip', f'https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/{revision}/cliopatria.geojson.zip',
                 '20d8e38baf8ea958d149883bc9b8e10f72c703bfdc79cb655b4fe16534c2f003')
rows=[]
with archive.open('cliopatria.geojson') as data:
    for index,f in enumerate(ijson.items(data,'features.item',use_float=True)):
        p=f['properties']
        if p['Type']!='POLITY' or not f['geometry'] or not p['FromYear']<=1500<=p['ToYear']:
            continue
        geom=shape(f['geometry']).simplify(.035)
        if geom.is_empty:
            continue
        rows.append(dict(id=f'clio-{index}',entity=p['Wikidata'] or p['Name'],name=p['Name'].strip('()'),source='Cliopatria',
                         start=1500,end=1501,
                         geometry=json.loads(shapely.to_geojson(shapely.set_precision(geom,.001,mode='pointwise')))))
Path('public/history/1500.json').write_text(json.dumps(rows,separators=(',',':'))+'\n')
print(len(rows),'polity records')
