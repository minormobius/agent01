"""Run with Python 3.12, rasterio, pyshp, requests, Pillow, numpy, pyproj.
Argument 1 is a persistent download cache outside the web root.
"""
from pathlib import Path
from zipfile import ZipFile
from io import BytesIO
import sys, math, json, hashlib
import requests, rasterio, shapefile
from rasterio.warp import calculate_default_transform, reproject
from pyproj import Proj
import numpy as np
from PIL import Image

cache = Path(sys.argv[1])
cache.mkdir(exist_ok=True)
out = Path(__file__).resolve().parents[1] / 'public'
for directory in ['tiles', 'data']:
    (out / directory).mkdir(exist_ok=True)

def fetch(name, url):
    path = cache / name
    if not path.exists():
        response = requests.get(url, timeout=180)
        response.raise_for_status()
        path.write_bytes(response.content)
    return path

def save(name, data):
    (out / 'data' / name).write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':'))+'\n')

stac = 'https://stac.astrogeology.usgs.gov/api/collections/galileo_usgs_photogrammetrically_controlled_'
def items(name, suffix):
    return {f['id']: f['assets'] for f in json.loads(fetch(name, stac+suffix).read_text())['features']}

def bounds(s):
    p = Proj(s.crs)
    w,n = p(s.bounds.left,s.bounds.top,inverse=True)
    e,b = p(s.bounds.right,s.bounds.bottom,inverse=True)
    return [[b,w%360],[n,e%360]]

def terrain(path, key, name, url, usgs):
    with rasterio.open(path) as s:
        grid = s.read(1,masked=True).filled(-32768).astype('float32')
        box = bounds(s)
        # The small Conamara inset uses an orthographic grid. Preserve original
        # values and mask with nearest-neighbour sampling onto angular cells.
        if s.crs.to_dict()['proj'] == 'ortho':
            geo = s.crs.geodetic_crs if hasattr(s.crs,'geodetic_crs') else rasterio.crs.CRS.from_string('+proj=longlat +R=1561000')
            trans,w,h = calculate_default_transform(s.crs,geo,s.width,s.height,*s.bounds)
            grid = reproject(grid,np.empty((h,w),'float32'),src_transform=s.transform,
                src_crs=s.crs,dst_transform=trans,dst_crs=geo,src_nodata=-32768,dst_nodata=-32768)[0]
            box = [[trans.f+h*trans.e,trans.c],[trans.f,trans.c+w*trans.a]]
        good = grid != -32768
        valid = grid[good]
        assert valid.size and np.isfinite(valid).all() and valid.min()>-10000
        h,w = grid.shape
        grid.astype('<f4').tofile(out/'data'/f'{key}.bin')
        return dict(id=key,name=name,url=url,usgs=usgs,box=box,w=w,h=h,step=round(s.res[0],2),
            low=math.floor(valid.min()),high=math.ceil(valid.max()),count=int(good.sum()))

dtms = items('d','dtms/items')
sites = []
for n,key,title in [('Pwyll_Crater','pwyll','Pwyll Crater'),('Cilix_Crater','cilix','Cilix Crater'),
    ('Agenor','agenor','Agenor Linea'),('Rhadamanthys','rhad','Rhadamanthys'),('Yelland_Ridges','yelland','Yelland Ridges')]:
    url = dtms[n]['dtm']['href']
    sites.append(terrain(fetch(n+'.tif',url),key,title,url,True))

# Steinbrügge 2020, CC BY 4.0. Use the controlled USGS models where
# geographic coverage duplicates a site in this archive.
with ZipFile(fetch('menzip','https://data.mendeley.com/public-api/zip/fdzhc3wywr/download/1')) as z:
    for n,key,title in [('Conamara_LowRes','conamara','Conamara Chaos'),('Conamara_HighRes','inset','Conamara detail'),
        ('Mannannan','manannan','Manannán Crater'),('Darkspot','dark','Dark Spot'),('Powys','powys','Powys')]:
        path = next(f for f in z.namelist() if f.endswith(n+'.tiff'))
        sites.append(terrain(BytesIO(z.read(path)),key,title,'https://doi.org/10.17632/fdzhc3wywr.1',False))
save('sites.json', sites)
names = fetch('g.zip','https://asc-planetarynames-data.s3.us-west-2.amazonaws.com/EUROPA_nomenclature_center_pts.zip')
save('places.json',[dict(name=r.name,lat=round(r.center_lat,5),lon=round(r.center_lon%360,5),
    size=round(r.diameter,2),type=r.type.split(',')[0],origin=r.origin,id=int(r.link.split('/')[-1]))
    for r in shapefile.Reader(str(names)).records() if r.approval=='Adopted by IAU'])

# Regional images are independently contrast-stretched for display.
images = items('m','mosaics/items?limit=300')
sequences = """12ESWEDGE_01 12ESWEDGE_02 19ESRHADAM01 15ESCILIXS02 17ESAGENOR03
12ESPWYCOL01 12ESCHAOS_01 12ESMOTTLE01 17ESTHRACE01 14ESTYREHR01 14ESDRKSPT01
E6ESCRATER02 E6ESDRKLIN01 17ESWEDGES01 15ESRELIEF02 14ESCRATER02 14ESCRATER01""".split()
layers = []
for seq in sequences:
    name = next(k for k in images if k.startswith(seq+'_GalileoSSI_Equi'))
    url = images[name]['image']['href']
    with rasterio.open(fetch(name+'.tif',url)) as s:
        a = s.read(1,masked=True)
        lo,hi = np.percentile(a.compressed(), [.3,99.7])
        lum = ((a.data-lo)/(hi-lo)*214+18).clip(0,255).astype('uint8')
        im = Image.fromarray(lum)
        im.putalpha(Image.fromarray((~a.mask).astype('uint8')*255))
        im.save(out/'data'/f'{seq}.webp',quality=89)
        layers.append(dict(id=seq,box=bounds(s),step=int(s.res[0]),url=url))
save('images.json',sorted(layers,key=lambda i:-i['step']))

# 2:1 simple cylindrical tile pyramid, 640px tiles. Source pixels cover
# 360 x 180 degrees to within one pixel. Respect the south-polar gap.
world = fetch('world.tif','https://asc-pds-services.s3.us-west-2.amazonaws.com/mosaic/Europa_Voyager_GalileoSSI_global_mosaic_500m.tif')
assert hashlib.md5(world.read_bytes()).hexdigest() == 'fc303afbf4e5c2e2f5384b9700b3c4ad'
with rasterio.open(world) as src:
    for z in range(5):
        k = 2**z
        frame = src.read(1,out_shape=(640*k,1280*k),resampling=rasterio.enums.Resampling.bilinear)
        for x in range(k*2):
            for y in range(k):
                im = Image.fromarray(frame[y*640:(y+1)*640,x*640:(x+1)*640])
                im.save(out/'tiles'/f'{z}-{x}-{y}.webp',quality=90)
