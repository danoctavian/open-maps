import json
from pathlib import Path
import shapefile
import shapely
from shapely.geometry import shape
from source import source

source('rivers.zip','https://naturalearth.s3.amazonaws.com/50m_physical/ne_50m_rivers_lake_centerlines.zip',
       'c607d9d7e7702827a7996fff6dc17b87a338c5ed3b52d12c402e0c9669cc7b56')
lines = []
with shapefile.Reader('.cache/rivers.zip') as rivers:
    for row in rivers.iterShapeRecords():
        if row.record.scalerank <= 4:
            geo = shape(row.shape.__geo_interface__).simplify(.04)
            lines.append(shapely.set_precision(geo,.001))
Path('public/rivers.json').write_text(shapely.to_geojson(shapely.GeometryCollection(lines)))
