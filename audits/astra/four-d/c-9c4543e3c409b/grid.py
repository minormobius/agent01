"""Audit the entire ladder table at published rhoRef, without overwriting the owner's table."""
from burn import inputs, solve, table, MU, MEV
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
import sys

@lru_cache(None)
def cached(root):
    return inputs(root)

def calculate(args):
    root, s, i, j = args
    data=cached(root)
    law=data[2]
    model=law['models']['ladder'][s]
    orig=model['grid'][i][j]
    pt=dict(name=s,s=float(s),i=i,j=j,T=law['T'][i],rho=law['rho'][j],rhoRef=model['rhoRef'][i])
    row,x=solve(data,pt,rtol=1.e-8,atol=1.e-19,require_half=False)
    t=row['t'] if row['half'] else None
    # Less cancellation in cells with negligible reaction progress.
    eps=row['MeV']*MEV/MU/row['t']
    dt=100*(t/orig['th']-1) if t and orig['th'] else None
    de=100*(eps/orig['eps']-1) if orig['eps'] else None
    return dict(s=s,i=i,j=j,T=pt['T'],rho=pt['rho'],rho_ref=pt['rhoRef'],half_s=t,eps_Wkg=eps,
                posted_half_s=orig['th'],posted_eps_Wkg=orig['eps'],dt_pct=dt,deps_pct=de,
                maxAerr=row['maxAerr'],minY=row['minY'])

if __name__=='__main__':
    root=sys.argv[1]
    law=inputs(root)[2]
    cells=[(root,s,i,j) for s in law['models']['ladder'] for i in range(len(law['T'])) for j in range(len(law['rho']))]
    with ProcessPoolExecutor(int(sys.argv[2])) as pool:
        table('ladder.csv',pool.map(calculate,cells,chunksize=2))
