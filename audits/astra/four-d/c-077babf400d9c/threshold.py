"""4D Minnesota singlet threshold. No inputs from the owner's code or data.
Both forces use the paper's constants in MeV and fm. Run with Python 3 and SciPy.
"""
import json, math
import numpy as np
from scipy.integrate import solve_ivp
from scipy.optimize import brentq
from scipy.linalg import eigvalsh_tridiagonal
from scipy.special import kv,kvp
C=41.47106
E2=1.43996
def grid(R,h,charge):
    r=h*np.arange(1,round(R/h))
    t=C/h**2
    D=2*t+.75*C/r**2+200*np.exp(-1.487*r*r)+charge/r
    V=91.85*np.exp(-.465*r*r)
    off=np.full(len(r)-1,-t)
    def energy(s):
        return float(eigvalsh_tridiagonal(D-s*V,off,select='i',select_range=(0,0),check_finite=False)[0])
    return dict(R_fm=R,h_fm=h,e2=charge,threshold=brentq(energy,1.85,2.1,xtol=1e-10),
                lowestBoxEnergyAt1_90_MeV=energy(1.90))
def shoot(r,charge,tol):
    # Zero-energy regular radial wavefunction phi in d=4, unreduced.
    # Outside the nuclear range: r^-2 (neutral), r^-1 K2(2 sqrt(a r)) (repulsive).
    a=charge/C
    z=2*math.sqrt(a*r)
    target=(-1+z*.5*kvp(2,z)/kv(2,z))/r if a else -2/r
    def boundary(s,diagnostic=False):
        def rhs(x,y):
            v=(200*math.exp(-1.487*x*x)-91.85*s*math.exp(-.465*x*x))/C
            return [y[1],v*y[0]+(a*y[0]-3*y[1])/x]
        # Regular cusp at zero, followed by its analytic quadratic coefficient.
        b=a/3
        c=((200-91.85*s)/C+a*b)/8
        x=1e-7
        sol=solve_ivp(rhs,(x,r),[1+b*x+c*x*x,b+2*c*x],method='DOP853',rtol=tol,atol=tol*1e-3,max_step=.1)
        assert sol.success
        if diagnostic: assert np.all(sol.y[0]>0)
        u,du=sol.y[:,-1]
        return du-target*u
    s=brentq(boundary,1.85,2.1,xtol=1e-13)
    boundary(s,True)
    return dict(match_fm=r,e2=charge,relativeTolerance=tol,threshold=s)
box=[grid(R,h,q) for R,h in [(80,.01),(160,.01),(160,.005)] for q in (0,E2)]
inf=[shoot(R,q,tol) for R,tol in [(10,1e-9),(14,1e-11),(20,1e-12)] for q in (0,E2)]
assert abs(box[0]['threshold']-1.8909)<.00005
for i in range(2):
    vals=[x['threshold'] for x in inf[i::2]]
    assert max(vals)-min(vals)<1e-7
    assert abs(vals[-1]-box[-2+i]['threshold'])<.00025
assert inf[-2]['threshold']<1.90<inf[-1]['threshold']
print(json.dumps(dict(box=box,exterior=inf,shift=inf[-1]['threshold']-inf[-2]['threshold']),indent=2))
