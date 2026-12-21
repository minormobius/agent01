"""Area overlaps for archived angular pixels. Run in the extracted 0.4 root."""
from pathlib import Path
import csv, json, sys
import numpy as np

root = Path('eu/public/data')
out = Path(sys.argv[1])
sites = json.loads((root/'sites.json').read_text())
DEG = 360/540
R = 1560.8  # km

def save(name, rows):
    with (out / (name + '.csv')).open('w', newline='') as f:
        tab = csv.DictWriter(f, fieldnames=rows[0].keys(), lineterminator="\n")
        tab.writeheader()
        tab.writerows(rows)

def widths(a, b):
    """Overlap widths of ascending intervals a with ascending intervals b."""
    return np.maximum(0, np.minimum(a[1:,None], b[None,1:])-np.maximum(a[:-1,None], b[None,:-1]))

def read(s):
    z = np.fromfile(root / (s['id']+'.bin'), '<f4').reshape(s['h'], s['w']).astype(float)
    good = z != -32768
    assert np.isfinite(z).all() and good.sum() == s['count']
    z[~good]=0
    return z,good

def integrate(s):
    (S,W),(N,E) = s['box']
    assert 0<W<E<=360 and -90<S<N<90
    z,good = read(s)
    # Use increasing colatitude and increasing unwrapped east longitude.
    # Positions are pixel edges. Area is R^2 d(lambda) d(-sin latitude).
    row = np.arange(np.floor((90-N)/DEG), np.ceil((90-S)/DEG)+1, dtype=int)
    col = np.arange(np.floor((180+W)/DEG), np.ceil((180+E)/DEG)+1, dtype=int)
    lat = -np.sin(np.radians(90-row*DEG))
    lon = np.radians(col*DEG-180)
    slat = -np.sin(np.radians(np.linspace(N,S,s['h']+1)))
    slon = np.radians(np.linspace(W,E,s['w']+1))
    dy,dx = widths(lat,slat),widths(lon,slon)
    area = dy @ good.astype(float) @ dx.T
    height_area = dy @ z @ dx.T
    coverage = area / np.outer(np.diff(lat), np.diff(lon))
    assert 0 <= coverage.min() <= coverage.max() < 1+1e-10
    np.testing.assert_allclose(area.sum(), np.diff(slat) @ good @ np.diff(slon),rtol=1e-10)
    np.testing.assert_allclose(height_area.sum(), np.diff(slat) @ z @ np.diff(slon),atol=1e-12)
    for r,c in zip(*np.nonzero(coverage>1e-10)):
        yield dict(site=s['id'],cell=int(row[r]*540+col[c]%540),
                   lat=90-(row[r]+.5)*DEG,lon=((col[c]+.5)*DEG-180)%360,
                   valid_fraction=min(coverage[r,c],1),valid_km2=area[r,c]*R*R,
                   height_m=height_area[r,c]/area[r,c])

if __name__=='__main__':
    rows=[v for s in sites for v in integrate(s)]
    summaries=[]
    for s in sites:
        a=[v for v in rows if v['site']==s['id']]
        z,mask=read(s)
        n={f'cells_{cut}pct':sum(v['valid_fraction']>=cut/100 for v in a) for cut in [0,25,50,75]}
        summary=dict(site=s['id'],name=s['name'],valid_posts=s['count'],min_m=z[mask].min(),max_m=z[mask].max(),
                     valid_km2=sum(v['valid_km2'] for v in a),**n,source=s['url'])
        summaries.append(summary)
        print(s['id'],list(n.values()),round(max(v['valid_fraction'] for v in a),3),summary['min_m'],summary['max_m'])
    save('support',summaries)
    save('cells',rows)
