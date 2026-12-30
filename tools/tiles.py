"""Resample Natural Earth II into 512 px Web Mercator XYZ tiles."""
from pathlib import Path
import numpy as np
from PIL import Image
from source import source

archive = source('ne.zip', 'https://naturalearth.s3.amazonaws.com/50m_raster/NE2_50M_SR_W.zip',
                 '7e0e07089b699a3cccad98dd1b2446390d8e3f8c5006359d477a329cebcafaa9')
with Image.open(archive.extract('NE2_50M_SR_W/NE2_50M_SR_W.tif', '.cache')) as tif:
    src = np.asarray(tif)
for z in range(6):
    n = 2 ** z
    for y in range(n):
        lat = np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * (y + (np.arange(512) + .5) / 512) / n))))
        row = src[((90 - lat) * 30).astype(int)]
        strip = Image.fromarray(row).resize((512*n, 512), Image.Resampling.LANCZOS)
        for x in range(n):
            pixels = np.array(strip.crop((x*512, 0, (x+1)*512, 512))).astype(float)
            r, g, b = pixels.transpose(2, 0, 1)
            water = np.clip((b-r-5)/25, 0, 1)[:, :, None]
            sea = (g[:, :, None]-161)*[.64,.91,.94]+[39,90,111]
            land = (pixels-180)*1.24+[186,174,151]
            tile = Image.fromarray(np.clip(water*sea+(1-water)*land, 0, 255).astype('uint8'))
            dest = Path(f'public/t/{z}/{x}')
            dest.mkdir(parents=True, exist_ok=True)
            tile.save(dest/f'{y}.webp', quality=84, method=2)
            if z == 0:
                Path("src/world.webp").write_bytes((dest / "0.webp").read_bytes())
