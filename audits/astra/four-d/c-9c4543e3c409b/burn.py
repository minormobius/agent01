"""A9. Integrate the supplied network from its data, independently of its JS solver."""
import csv
import json
from pathlib import Path
import sys
from math import log
import numpy as np
from scipy.integrate import solve_ivp

MEV = 1.602176634e-13
MU = 1.66053906660e-27
GYR = 3.15576e16


def inputs(root):
    root = Path(root) / 'four'
    raw = (root / 'fusion/data4.js').read_text()
    # Only the two exported JSON literals are inputs. Never execute the file.
    def literal(name):
        return json.JSONDecoder().raw_decode(raw.split('export const '+name+' = ', 1)[1])[0]
    law = json.loads((root / 'fusion/eps4.json').read_text())
    check = json.loads((root / 'papers/p2/data/eps4check.json').read_text())
    return np.log(literal('TGRID')), literal('NET4'), law, check


def points(root, data):
    _, _, law, check = data
    lives = json.loads((Path(root) / 'four/papers/p2/data/lifetimes.json').read_text())
    def near(xs, x):
        return int(np.argmin(abs(np.log(np.array(xs)/x))))
    for p in check['points']+[check['corner']]:
        s = p['s']
        if p is check['corner']:
            tc, rc, name = 7.36e7, 3.16e16, 'hot'
        else:
            sun, = [r['sun'] for r in lives['runs'] if r['G']==1e-17 and r['mass']=='ladder' and r['s']==s]
            tc, rc, name = sun['Tc'], sun['rhoc'], str(s)
        i, j = near(law['T'], tc), near(law['rho'], rc)
        T, rho = law['T'][i], law['rho'][j]
        model = law['models']['ladder'][str(s)]
        ref = model['rhoRef'][i]
        assert abs(T/p['T']-1)<5e-6 and abs(rho/p['rho']-1)<5e-6 and ref==p['rhoRef']
        yield dict(name=name, s=s, i=i, j=j, T=T, rho=rho, rhoRef=ref), p, model['grid'][i][j]


def build(data, pt, remove=None, ec_scale=1., ne_ref=None):
    """S is the stoichiometric matrix. Construct one polynomial term per reaction."""
    temps, nets, _, _ = data
    net = nets[str(pt['s'])]
    keys = [x['key'] for x in net['species']]
    ix = {k:i for i,k in enumerate(keys)}
    A,Z,N,B = np.array([[x[k] for x in net['species']] for k in ('A','Z','N','B')])
    assert np.all(A==Z+N)
    y0 = np.zeros(len(keys))
    y0[ix['1-1']], y0[ix['2-4']] = .75, .25/4
    terms = []
    for r in net['reactions']:
        ec = r.get('kind')=='ec'
        if remove=='added' and r.get('added'): continue
        if ec and remove in ('ec',r['r'][0]): continue
        a = [ix[k] for k in r['r']]
        if 'lam' in r:
            assert len(a)==1
            k = r['lam'] * (ec_scale if ec else 1.)
        else:
            assert len(a)==2
            k = np.exp(np.interp(log(pt['T']),temps,np.log(np.maximum(1.e-300,r['k']))))
            k *= pt['rho']/pt['rhoRef'] / (2 if a[0]==a[1] else 1)
        terms.append((a,[ix[k] for k in r['p']],k,ec))
    m,n = len(terms),len(keys)
    S = np.zeros((n,m))
    # Rate matrix for each factor. A unary decay has a constant second factor.
    L,R = np.zeros((2,m,n))
    c = np.zeros(m)
    for j,(a,b,k,ec) in enumerate(terms):
        for i in b: S[i,j]+=1
        for i in a: S[i,j]-=1
        L[j,a[0]]=k
        if len(a)==2: R[j,a[1]]=1.
        elif ec and ne_ref is not None: R[j,:]=Z*pt['rho']/(MU*ne_ref)
        else: c[j]=1.
    assert not np.any(A@S)
    def f(t,y):
        return S@((L@y)*(R@y+c))
    def jac(t,y):
        return S@((R@y+c)[:,None]*L+(L@y)[:,None]*R)
    return f,jac,y0,ix,A,Z,N,B


def solve(data,pt,method='BDF',rtol=1.e-9,atol=1.e-20,target=.375,require_half=True,**options):
    f,jac,y0,ix,A,Z,N,B = build(data,pt,**options)
    def half(t,y):
        return y[ix['1-1']]-target
    half.terminal=True
    half.direction=-1
    sol=solve_ivp(f,(0.,1.e22),y0,method=method,jac=jac,events=half,rtol=rtol,atol=atol)
    if sol.status<0 or (require_half and sol.status!=1):
        raise RuntimeError((pt['name'],method,sol.message,sol.t[-1],sol.y[ix['1-1'],-1]))
    t,y = sol.t[-1],sol.y[:,-1]
    d=y-y0
    delta=d@(938.783*Z+939.565*N-B)
    # Baryon conservation cancels the common rest energy.
    released=d@(B-.782*N)
    assert (sol.status==0 or abs(half(t,y))<1e-10) and abs(delta+released)<1e-7
    return dict(half=sol.status==1,t=t,eps=-delta*MEV/MU/t,MeV=released,Ye=Z@y,steps=len(sol.t)-1,
                maxAerr=np.max(abs(A@sol.y-1)),minY=np.min(sol.y)), y*A


def table(path,rows):
    with open(path,'w',newline='') as out:
        writer=None
        for row in rows:
            if writer is None:
                writer=csv.DictWriter(out,fieldnames=list(row),lineterminator='\n')
                writer.writeheader()
            writer.writerow(row)
            out.flush()


def compare(root,method):
    data=inputs(root)
    for pt,report,cell in points(root,data):
        row,x=solve(data,pt,method=method)
        ref=report['now']
        dt,de=100*(row['t']/ref['th']-1),100*(row['eps']/ref['eps']-1)
        print(pt['name'],method,'%.8g %.8g   %+.4f%%  %+.4f%%  %d steps   %.2g' %
              (row['t'],row['eps'],dt,de,row['steps'],row['maxAerr']),flush=True)
        yield {**pt,**row,'posted_t':ref['th'],'posted_eps':ref['eps'],'dt_pct':dt,'deps_pct':de,
               'grid_t':cell['th'],'grid_eps':cell['eps'],'dt_grid_pct':100*(row['t']/cell['th']-1),
               'deps_grid_pct':100*(row['eps']/cell['eps']-1)}


if __name__=='__main__':
    table(sys.argv[2]+'.csv',compare(*sys.argv[1:3]))
