"""Compare table interpolation at unchanged historical centres with a direct burn.
Use the shell4 convention to interpolate log rhoRef off-grid."""
from burn import inputs,points,table,solve,GYR
import sys,json,csv
from pathlib import Path
import numpy as np

root=Path(sys.argv[1])
data=inputs(root)
law=data[2]
life=json.loads((root/'four/papers/p2/data/lifetimes.json').read_text())
grid={(r['s'],int(r['i']),int(r['j'])):r for r in csv.DictReader(open('ladder.csv'))}

def weights(arr,x):
    a=np.log(arr)
    i=np.searchsorted(a,np.log(x))-1
    if not 0<=i<len(arr)-1: raise ValueError(x)
    f=(np.log(x)-a[i])/(a[i+1]-a[i])
    return [(i,1-f),(i+1,f)]

def sample():
    for p,_,_ in points(root,data):
        if p['name']=='hot': continue
        s=str(p['s'])
        sun,=[q['sun'] for q in life['runs'] if q['mass']=='ladder' and q['s']==p['s'] and q['G']==1e-17]
        T,rho=sun['Tc'],sun['rhoc']
        tt=weights(law['T'],T)
        rr=weights(law['rho'],rho)
        ref=np.exp(sum(w*np.log(law['models']['ladder'][s]['rhoRef'][i]) for i,w in tt))
        def interp(key):
            return np.exp(sum(u*v*np.log(float(grid[s,i,j][key])) for i,u in tt for j,v in rr))
        exact,_=solve(data,{**p,'T':T,'rho':rho,'rhoRef':ref},method='Radau')
        yield dict(s=s,T=T,rho=rho,rhoRef=ref,
                   posted_Gyr=interp('posted_half_s')/GYR,corrected_Gyr=interp('half_s')/GYR,
                   direct_Gyr=exact['t']/GYR,posted_Wkg=interp('posted_eps_Wkg'),
                   corrected_Wkg=interp('eps_Wkg'),direct_Wkg=exact['eps'],
                   direct_minus_posted_time_pct=100*(exact['t']/interp('posted_half_s')-1),
                   direct_minus_posted_eps_pct=100*(exact['eps']/interp('posted_eps_Wkg')-1),
                   direct_minus_new_time_pct=100*(exact['t']/interp('half_s')-1),
                   direct_minus_new_eps_pct=100*(exact['eps']/interp('eps_Wkg')-1))
table('fixed_centres.csv',sample())
