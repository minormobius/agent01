"""Two bent strips with a common crease direction, arms at angles th1 < th2 from the same first arm: if they do not cross, which first arm is higher?
Cross-section test of the flap lemma, with random small shifts and tilts."""
import numpy as np
r=np.random.default_rng(1); n=0; bad=0; H=.75**.5
def cross(a,b,c,d):
    s=lambda p,q,x:(q[0]-p[0])*(x[1]-p[1])-(q[1]-p[1])*(x[0]-p[0]); return s(a,b,c)*s(a,b,d)<0 and s(c,d,a)*s(c,d,b)<0
for _ in range(60000):
    th=np.sort(r.uniform(.15,2*np.pi-.15,2))
    if th[1]-th[0]<.1: continue
    V=[]
    for t in th: e=np.exp(r.uniform(-9,-4.5)); o=r.normal(size=2)*e; a,b=r.normal(size=2)*e; V.append((o+H*np.array([np.cos(a),np.sin(a)]),o,o+H*np.array([np.cos(t+b),np.sin(t+b)])))
    A,B=V
    if any(cross(A[i],A[i+1],B[j],B[j+1]) for i in (0,1) for j in (0,1)): continue
    y=lambda W:np.interp(.29,[W[1][0],W[0][0]],[W[1][1],W[0][1]]); n+=1; bad+=y(A)<=y(B)   # the smaller angle lies above
print('pairs without crossing',n,'against the lemma',bad)
