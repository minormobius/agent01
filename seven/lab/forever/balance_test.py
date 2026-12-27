"""balance.md, step 1: for a unit triangle inside radius R, the projected area counted without sign is at least I(w, R). Random triangles, then a descent on the ratio. (numpy, about 20 s)"""
import numpy as np
r=np.random.default_rng(1); rho=3**.5/6
def I0(w,R): A=3/(4*rho**3*w); B=1/(np.pi*rho**2)+3*R/(4*rho**3); return 1/np.hypot(A,B)
n=40; G=np.array([[(i+j2/3)/n,(j+j2/3)/n] for j2 in (1,2) for i in range(n) for j in range(n-i-(j2-1))])   # centroids of n^2 small triangles
assert len(G)==n*n
def I(q,c,w):  # q: two orthonormal rows in the plane, c: centroid
    e=np.array([[1,0],[-.5,.75**.5],[-.5,-.75**.5]])/3**.5@q+c; X=e[0]+G@(e[1:]-e[0]); m=np.cross(q[0],q[1]); return np.abs(m[2]+w*(m[1]*X[:,0]-m[0]*X[:,1])).mean()*3**.5/4, np.linalg.norm(e[:,:2],axis=1).max()
def frame(g): a=g[:3]/np.linalg.norm(g[:3]); b=g[3:]-a*(a@g[3:]); return np.array([a,b/np.linalg.norm(b)])
low={}
for w in (.01,.1,1.,5.):
    for R in (1.,3.,10.,30.):
        best=9
        for s in range(12):
            g=r.normal(size=6); c=r.normal(size=3); c[2]=0; c*=r.random()*(R-.6)/np.linalg.norm(c); f=9
            for t in range(250):
                st=.5*.97**t; g2=g+st*r.normal(size=6); c2=c+st*R*r.normal(size=3)*[1,1,0]; v,rad=I(frame(g2),c2,w)
                if rad<=R and v<f: f,g,c=v,g2,c2
            best=min(best,f)
        low[w,R]=best/I0(w,R)
print('smallest area found / bound:',{k:round(v,2) for k,v in low.items()}); assert min(low.values())>=1
