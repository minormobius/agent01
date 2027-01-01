"""Put the open maps on one 30 m grid.  python prep.py <work-dir>
Expects <work-dir>/dem/N30E043.tif ... (Copernicus GLO-30) and <work-dir>/wc/N30E042.tif ... (ESA WorldCover v200).
Sentinel-2 is read straight from the public bucket. Writes <work-dir>/grid/*.npy."""
import json, sys, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np, rasterio
from rasterio.vrt import WarpedVRT
from rasterio.transform import from_origin
from rasterio.windows import from_bounds
from rasterio.enums import Resampling

W, E, S, N, K = 43.5, 47.0, 30.3, 33.9, 3600
H, V = int(round((N - S) * K)), int(round((E - W) * K))
T = from_origin(W, N, 1 / K, 1 / K)
BANDS = {"blue": "B02", "green": "B03", "red": "B04", "nir": "B08", "swir16": "B11"}

def paint(out, path, method, skip=None):
    """Read one source onto the part of the grid it covers; fill only empty cells."""
    with rasterio.open(path) as src, WarpedVRT(src, crs="EPSG:4326", transform=T, width=V, height=H, resampling=method, nodata=skip) as vrt:
        b = rasterio.warp.transform_bounds(src.crs, "EPSG:4326", *src.bounds)
        x0, x1 = max(0, int((b[0] - W) * K)), min(V, int((b[2] - W) * K) + 1); y0, y1 = max(0, int((N - b[3]) * K)), min(H, int((N - b[1]) * K) + 1)
        if x1 <= x0 or y1 <= y0: return
        a = vrt.read(1, window=rasterio.windows.Window(x0, y0, x1 - x0, y1 - y0)); part = out[y0:y1, x0:x1]
        m = (part == 0) & (a != 0); part[m] = a[m]

def main(d):
    os.makedirs(f"{d}/grid", exist_ok=True)
    os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MAX_RETRY="4", GDAL_HTTP_RETRY_DELAY="2", CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif")
    import rasterio.warp
    dem = np.zeros((H, V), "float32")
    for n in range(30, 34):
        for e in range(43, 47): paint(dem, f"{d}/dem/N{n}E0{e}.tif", Resampling.nearest)
    np.save(f"{d}/grid/dem.npy", dem); print("height", dem.min(), dem.max(), "empty", float((dem == 0).mean()), flush=True)
    lc = np.zeros((H, V), "uint8")
    for t in ("N30E042", "N30E045", "N33E042", "N33E045"): paint(lc, f"{d}/wc/{t}.tif", Resampling.mode)
    np.save(f"{d}/grid/lc.npy", lc); print("land cover", {int(k): int(c) for k, c in zip(*np.unique(lc, return_counts=True))}, flush=True)
    q = json.dumps({"collections": ["sentinel-2-l2a"], "bbox": [W, S, E, N], "datetime": "2021-09-01T00:00:00Z/2021-10-10T00:00:00Z", "query": {"eo:cloud_cover": {"lt": 1}}, "limit": 250}).encode()
    F = json.load(urllib.request.urlopen(urllib.request.Request("https://earth-search.aws.element84.com/v1/search", q, {"Content-Type": "application/json"}), timeout=90))["features"]
    best = {}
    for f in F:
        p = f["properties"]; g, c = p["grid:code"], p.get("s2:nodata_pixel_percentage", 0) + p["eo:cloud_cover"]
        if g not in best or c < best[g][0]: best[g] = (c, f)
    json.dump({g: f["id"] for g, (c, f) in sorted(best.items())}, open(f"{d}/grid/scenes.json", "w"), indent=1)
    scenes = [f for _, (c, f) in sorted(best.items())]
    def band(name):
        out = np.zeros((H, V), "uint16")
        for f in scenes: paint(out, f["assets"][name]["href"], Resampling.average, 0)
        np.save(f"{d}/grid/{name}.npy", out); return name, float((out == 0).mean()), int(np.median(out[::50, ::50]))
    with ThreadPoolExecutor(5) as ex:
        for r in ex.map(band, BANDS): print("image", *r, flush=True)
if __name__ == "__main__": main(sys.argv[1])
