"""Run from the pinned pay directory. Use its motion generator and compare
its debt calculation with a direct sum that has no shut-edge terms."""
import sys
from pathlib import Path
import numpy as np
s=float(sys.argv[1])
N=int(sys.argv[2])
sys.path.insert(0,str(Path.cwd()))
sys.argv=['flat','1','1',str(N),str(s),'2']
import faces as F

rng=np.random.default_rng(260929)
seeds=np.array([F.lift(x) for x in map(F.params,F.ALL) if x is not None])
X=np.tile(seeds,(12,1))
perturb=rng.standard_normal(X.shape)*.003
perturb[:len(seeds)]=0
perturb[:,-F.nr:]=0
C,owe,mass,ok,P,Q=F.tally(X+perturb)
P,Q=P[ok],Q[ok]
assert len(P)>=12
dot=lambda a,b:(a*b).sum(-1)
def norm(a):return np.linalg.norm(a,axis=-1)
def unit(a):return a/norm(a)[...,None]
def vel(i,k):return Q[:,(np.arange(N)+k)%N,i]
def ray(i,j):return unit(P[:,None,j]-P[:,None,i])
def corner(i,j,k,dj,dk,flat=False):
    A,B=ray(i,j),ray(i,k)
    v=vel(i,0)
    u=unit(v)
    # Longitude by half-angle on the two normalized projections.
    a=unit(np.cross(u,A))
    b=unit(np.cross(u,B))
    angle=2*np.arctan2(norm(a-b),norm(a+b))
    z=norm(v)**s*(angle-(3 if flat else 1)*2*np.pi/7)
    for t,x,y,other in [(j,A,B,dj),(k,B,A,dk)]:
        r=norm(v)
        h=norm(vel(t,other))
        w=dot(v,x)
        # Angle above the edge normal in the transverse plane.
        perp=unit(y-x*dot(x,y)[...,None])
        T=np.arctan2(dot(perp,u),abs(dot(unit(np.cross(x,y)),u)))
        m=np.minimum(r,h)
        K=np.sign(w)*m**s*F.FR(np.clip(abs(w)/m,0,1),m/np.maximum(r,h))
        z-=K*T
    return z
score=np.zeros(Q.shape[:2])
assert len(F.FACES)==30
for a,b,c in F.FACES:
    for i,j,k in [(a,b,c),(b,c,a),(c,a,b)]:
        score+=corner(i,j,k,F.d[i,j],F.d[i,k])
for i in range(3):
    # At i the two open edges go two indices back and two ahead.
    j=(i-2)%3
    k=(i+2)%3
    score+=corner(i,j,k,(i-2)//3,(i+2)//3,True)
ref=(C[ok]-owe[ok])/mass[ok]
test=score.sum(axis=1)/(norm(Q[:,:,:3])**s).sum(axis=(1,2))
err=max(abs(ref-test))
print('s',s,'turns',N,'motions',len(P),'max difference %.3g'%err,'sample min %.6f'%min(test))
assert np.all(np.isfinite(test)) and err<1e-9
