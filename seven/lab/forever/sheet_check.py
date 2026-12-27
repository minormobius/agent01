"""Check a sheet with a one-sided motion (lines v, f, u): unit edges, no crossing (exact signs), valence, edge rates zero, every face moving to its own side, middle corners straight up."""
import sys,itertools,numpy as np
from fractions import Fraction as Fr
V={};U={};T=[]
for l in open(sys.argv[1]):
    w=l.split()
    if w[0]=='f':T.append(tuple(map(int,w[1:])))
    else:(V if w[0]=='v' else U)[int(w[1])]=np.array(w[2:],float)
E=sorted({tuple(sorted(e)) for t in T for e in itertools.combinations(t,2)}); err=max(abs(np.linalg.norm(V[a]-V[b])-1) for a,b in E); rate=max(abs((V[a]-V[b])@(U[a]-U[b])) for a,b in E)
he={}
for t in T:
    for k in range(3): e=(t[k],t[(k+1)%3]); assert e not in he; he[e]=1     # one orientation for the whole sheet, at most two faces an edge
mar=min(np.cross(V[t[1]]-V[t[0]],V[t[2]]-V[t[0]])@U[x]/.75**.5 for t in T for x in t)
up=max(abs(U[a]@(V[a]-V[b])) for a in (0,1,2) for b in (0,1,2))
X={v:[Fr(x) for x in p] for v,p in V.items()}; s=lambda a,b:[x-y for x,y in zip(a,b)]
def o(w,x,y,z): a,b,c=s(x,w),s(y,w),s(z,w); return a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0])
bad=0; TA=np.array([[V[x] for x in t] for t in T]); lo,hi=TA.min(1),TA.max(1)
for e in E:
    p,q=V[e[0]],V[e[1]]; l,h=np.minimum(p,q),np.maximum(p,q)
    for i in np.nonzero(((lo<=h)&(hi>=l)).all(1))[0]:
        t=T[i]
        if set(e)&set(t):continue
        P,Q=X[e[0]],X[e[1]];a,b,c=(X[v] for v in t);u,v=o(a,b,c,P),o(a,b,c,Q)
        if u*v>0:continue
        x=[o(P,Q,a,b),o(P,Q,b,c),o(P,Q,c,a)]; bad+=all(z>=0 for z in x) or all(z<=0 for z in x)
deg={v:sum(v in t for t in T) for v in V}; at={}
for d in deg.values(): at[d]=at.get(d,0)+1
print(sys.argv[1],'faces',len(T),'euler',len(V)-len(E)+len(T),'valences',dict(sorted(at.items())),'edge error %.0e rate %.0e'%(err,rate),'least margin %.4f'%mar,'middle sideways %.0e'%up,'crossings',bad)
