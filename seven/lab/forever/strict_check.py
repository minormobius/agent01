"""Codex's strict order conditions (forever/two-ended/README.md, section 2), in floating point: for every ordered pair of faces with a common corner, the best covector's margin."""
import sys,itertools,numpy as np
from scipy.optimize import linprog
def rd(f):
    V={};U={};T=[]
    for l in open(f):
        w=l.split()
        if w[0]=='f':T.append(tuple(map(int,w[1:])))
        else:(V if w[0]=='v' else U)[int(w[1])]=np.array(w[2:],float)
    return V,U,T

V,U,T=rd(sys.argv[1]); worst=9; cnt=[0,0]; bad=0
for f in T:
    for g in T:
        c=[x for x in f if x in g]
        if f==g or not c:continue
        o=V[c[0]]; R=[o-V[a] for a in f if a not in c]+[V[b]-o for b in g if b not in c]+[U[x] for x in c]
        r=linprog([0,0,0,-1],A_ub=np.array([[*(-x),1] for x in R]),b_ub=np.zeros(len(R)),A_eq=[[*(V[c[1]]-o),0]] if len(c)==2 else None,b_eq=[0] if len(c)==2 else None,bounds=[(-1,1)]*3+[(None,1)],method='highs'); cnt[len(c)-1]+=1; m=r.x[3]; bad+=m<1e-7; worst=min(worst,m)
piv=9
for v in sorted(V):
    q=sorted({x for t in T if v in t for x in t if x<v},key=int)
    if v>2: M=[V[v]-V[x] for x in q]; piv=min(piv,abs(np.linalg.det(M)) if len(q)==3 else np.linalg.norm(np.cross(*M))); assert len(q) in(2,3)
print(sys.argv[1],'ordered pairs sharing a corner, an edge:',cnt,'| fail',bad,'| least margin %.4f'%worst,'| least pivot %.3f'%piv)
