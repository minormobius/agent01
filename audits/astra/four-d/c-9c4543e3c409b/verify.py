"""Cross-check archived A9 evidence. Pass the pinned agent01 checkout root."""
import csv
import sys
from burn import inputs, solve, table, MEV, MU
import numpy as np

def read(file):
    with open(file) as f:
        return list(csv.DictReader(f))
root=sys.argv[1]
data=inputs(root)
law=data[2]
a,b=read('BDF.csv'),read('Radau.csv')
assert len(a)==len(b)==9
for k in ('t','eps'):
    maxdiff=max(abs(float(x[k])/float(y[k])-1) for x,y in zip(a,b))
    print('BDF / Radau max relative difference',k,maxdiff)
    assert maxdiff<1e-6
assert all(abs(float(x['dt_pct']))>1 and abs(float(x['deps_pct']))>1 for x in a)
assert {x['name'] for x in a if abs(float(x['dt_pct']))>10}=={'1.7','1.75','1.8','1.85'}
assert all(abs(float(x['pp_limit_pct']))<.0001 for x in read('endpoints.csv')[4:8])
g=read('ladder.csv')
assert len(g)==2728
assert all(bool(r['half_s'])==bool(r['posted_half_s']) for r in g)
for key in ('dt_pct','deps_pct'):
    v=np.abs([float(r[key]) for r in g if r[key]])
    print(key,'defined',len(v),'over 1%',sum(v>1),'over 10%',sum(v>10),'worst',max(v))
print('Maximum baryon residual',max(float(r['maxAerr']) for r in g))
assert max(float(r['maxAerr']) for r in g)<1e-10 and min(float(r['minY']) for r in g)>-1e-11
assert all(float(r['EC_MeV'])>0 for r in read('thresholds.csv'))
# Stress the coldest point, the worst time residual, the most strongly
# burning corner and the immediate boundary on each side of the 10% line.
indices={0,len(g)-1,max(range(len(g)),key=lambda i:abs(float(g[i]['dt_pct'] or 0)))}
for key in ('dt_pct','deps_pct'):
    for sign in (1,-1):
        indices.add(min((i for i,r in enumerate(g) if r[key] and sign*(abs(float(r[key]))-10)>0),
                        key=lambda i:abs(abs(float(g[i][key]))-10)))
def checks():
    for i in sorted(indices):
        r=g[i]
        pt=dict(name=r['s'],s=float(r['s']),T=float(r['T']),rho=float(r['rho']),rhoRef=float(r['rho_ref']))
        alt,_=solve(data,pt,method='Radau',rtol=2e-10,atol=1e-22,require_half=False)
        assert bool(alt['half'])==bool(r['half_s'])
        dt=alt['t']/float(r['half_s'] or 1.e22)-1
        de=(alt['MeV']*MEV/MU/alt['t'])/float(r['eps_Wkg'])-1
        assert abs(dt)<1e-6 and abs(de)<1e-6
        yield dict(**pt,half=alt['half'],time_relative_difference=dt,power_relative_difference=de)
table('spot_checks.csv',checks())
print('Radau checks passed on',len(indices),'additional cells')
