# Independent check of paper 2's star inequality: (a) its two-variable lemma on a fine grid, (b) whole random stars,
# folds measured straight from the triangles rather than through the lemma's angles, then pushed downhill.
import numpy as np
from scipy.optimize import minimize
p=19/12; c=1.163; f=lambda t: np.sign(t)*np.abs(t)**p
g=np.linspace(-1,1,6001); lo=9
for a in g:
    b=g; q=.75-a*a-b*b+a*b; k=q>1e-12; b=b[k]
    if not len(b): continue
    L=np.sqrt(q[k]); phi=np.arctan2(L,.5-a*b); T=np.arctan2(b-a/2,L); U=np.arctan2(a-b/2,L)
    v=-f(a)*T-f(b)*U+c*(phi-2*np.pi/7); i=v.argmin()
    if v[i]<lo: lo=v[i]; at=(a,b[i])
print('lemma: least value on a 6001^2 grid %.5f at a,b = %.3f %.3f (claimed > 0.001)'%(lo,*at))
rng=np.random.default_rng(1)
def close(B):                                   # Newton to unit vectors with neighbours at 60 degrees
    for _ in range(60):
        r=np.r_[(B*B).sum(1)-1,(B*np.roll(B,-1,0)).sum(1)-.5]
        if np.abs(r).max()<1e-13: return B
        J=np.zeros((14,21))
        for i in range(7):
            j=(i+1)%7; J[i,3*i:3*i+3]=2*B[i]; J[7+i,3*i:3*i+3]=B[j]; J[7+i,3*j:3*j+3]=B[i]
        B=B-(np.linalg.lstsq(J,r,rcond=None)[0]).reshape(7,3)
    return None
def simple(B):
    n=np.cross(B,np.roll(B,-1,0))
    for i in range(7):
        for j in range(i+2,7):
            if i==0 and j==6: continue
            l=np.cross(n[i],n[j]); m=np.linalg.norm(l)
            if m<1e-9: return False
            for x in (l/m,-l/m):
                if all(np.dot(np.cross(n[k],B[k]),x)>=-1e-9 and np.dot(np.cross(B[(k+1)%7],n[k]),x)>=-1e-9 for k in (i,j)): return False
    return True
def total(B,u):
    N=np.cross(B,np.roll(B,-1,0))/np.sin(np.pi/3); M=np.roll(N,1,0)
    th=np.arctan2((np.cross(M,N)*B).sum(1),(M*N).sum(1)); return float((-th*f(B@u)).sum()),float((N@u).min())
tried=0; best=[]
while tried<6000:
    B=close(rng.normal(size=(7,3)))
    if B is None or not simple(B): continue
    N=np.cross(B,np.roll(B,-1,0)); 
    if not np.isfinite(N).all(): continue
    u=rng.normal(size=(400,3)); u/=np.linalg.norm(u,axis=1)[:,None]; u=u[(u@N.T>=0).all(1)]
    if not len(u): continue
    tried+=1; vals=[total(B,w)[0] for w in u[:20]]; k=int(np.argmin(vals)); best.append((vals[k],B,u[k]))
best.sort(key=lambda t:t[0]); print('random simple stars with an allowed direction:',tried,' least sum %.4f'%best[0][0])
low=9
for v,B,u in best[:12]:
    cur=v
    for s in (.1,.03,.01,.003):
        for _ in range(250):
            C=close(B+s*rng.normal(size=(7,3))); w=u+s*rng.normal(size=3); w/=np.linalg.norm(w)
            if C is None or not simple(C): continue
            t,m=total(C,w)
            if m>=0 and t<cur: cur,B,u=t,C,w
    low=min(low,cur)
print('least sum after pushing the 12 worst downhill: %.4f (claimed >= 0.007)'%low)
