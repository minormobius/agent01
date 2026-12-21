"""Compare all five fixed responses on identical observational support."""
from aggregate import out, save, sites
import csv
import json
import numpy as np


def load():
    with (out / 'cells.csv').open() as f:
        cells = list(csv.DictReader(f))
    runs = sorted([json.loads(line) for path in out.glob('part*.jsonl')
                   for line in path.read_text().splitlines()], key=lambda r: (r['id'],r['onset']))
    assert len(runs) == 1080 and len({r['id'] for r in runs}) == 540
    assert all(a['id'] == b['id'] and a['onset'] == .5 and b['onset'] == 3.5
               for a,b in zip(runs[::2],runs[1::2]))
    assert all(r['te'] == [0,1,2,5,10] for r in runs)
    z = np.array([r['samples'] for r in runs])
    assert np.isfinite(z).all() and z.shape == (1080,5,len(cells))
    # First column is observed relief. Model columns ordered by draw, onset, Te.
    heights = np.array([float(v['height_m']) for v in cells])
    return cells, runs, np.column_stack([heights,z.reshape(-1,len(cells)).T])


def metric(cells, fields, cutoff, plane, omit, matched):
    numer = np.zeros(fields.shape[1])
    power = np.zeros(fields.shape[1]-1)
    cross = np.zeros(fields.shape[1]-1)
    area, n, surveys = 0, 0, 0
    for s in sites:
        if omit == s['id']:
            continue
        ix = [i for i,c in enumerate(cells)
              if c['site'] == s['id'] and float(c['valid_fraction']) >= cutoff]
        if len(ix) < 2:
            continue
        def col(key):
            return np.array([float(cells[i][key]) for i in ix])
        design = np.column_stack([np.ones(len(ix)),col('lat'),col('lon')])
        design[:,1:] -= design[:,1:].mean(axis=0)
        if (plane or matched) and (len(ix)<4 or np.linalg.matrix_rank(design)<3):
            continue
        if not plane:
            design = design[:,:1]
        w = col('valid_km2')
        x = np.sqrt(w[:,None])*design
        y = np.sqrt(w[:,None])*fields[ix]
        # Orthogonal projection removes the same nuisance terms from both sides.
        q, _ = np.linalg.qr(x)
        residual = y - q @ (q.T @ y)
        power += (residual[:,1:]**2).sum(axis=0)
        cross += residual[:,0] @ residual[:,1:]
        residual[:,1:] -= residual[:,[0]]
        numer += (residual**2).sum(axis=0)
        area += w.sum()
        surveys += 1
        n += len(ix)
    error = np.sqrt(numer/area)
    # Control with the same RMS as flexure but the spatial pattern of free flotation.
    # Fit no amplitude to the measured heights. Match separately on each support.
    power = power.reshape(-1,5)
    amp = np.sqrt(power/power[:,[0]])
    scaled = np.sqrt((numer[0]+power-2*amp*cross.reshape(-1,5)[:,[0]])/area)
    np.testing.assert_allclose(scaled[:,0], error[1::5], rtol=1e-10)
    return n, surveys, error[0], error[1:].reshape(-1,5), scaled


cells, runs, fields = load()
a = next(i for i,r in enumerate(runs) if r['id']==110 and r['onset']==.5)
rows, scores = [], []
for label,cut,tilt,omit,matched in [
    ('main',.50,False,None,False),('without_agenor',.50,False,'agenor',False),
    ('matched',.50,False,None,True),('plane',.50,True,None,True),
    ('quarter',.25,False,None,False),('three_quarters',.75,False,None,False)
]:
    n, surveys, base, e, scaled = metric(cells,fields,cut,tilt,omit,matched)
    if label=='main':
        assert (n,surveys)==(92,5)
        np.testing.assert_allclose([base,e[a,0],np.median(e[:,0])],
                                    [99.68945525,86.92926848,102.20547982],atol=1e-6,rtol=0)
    for j,te in enumerate(runs[0]['te']):
        err=e[:,j]
        rows.append(dict(case=label,te_km=te,cells=n,surveys=surveys,
                         baseline_m=round(base,6),draw110_m=round(err[a],6),
                         median_m=round(np.median(err),6),better_than_flat=int(sum(err<base)),
                         better_than_free=int(sum(err<e[:,0])),
                         better_than_scaled=int(sum(err<scaled[:,j])) if te else 0,
                         median_change_from_scaled_m=round(np.median(err-scaled[:,j]),6),
                         median_change_from_free_m=round(np.median(err-e[:,0]),6)))
    for run,line,control in zip(runs,e,scaled):
        scores.append(dict(case=label,draw=run['id'],onset=run['onset'],
                           **{f'te{te}_rmse_m':round(v,6) for te,v in zip(run['te'],line)},
                           **{f'scaled{te}_rmse_m':round(v,6) for te,v in zip(run['te'],control)}))
save('summary',rows)
save('endpoints',scores)
