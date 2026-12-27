"""Check a pleat (pleat60.txt): seven faces at each corner counted, unit edges, no crossing. Exact signs on the stored coordinates. python pleat_check.py pleat60.txt"""
import sys,itertools,numpy as np
from fractions import Fraction as Fr
V={};T=[]
for l in open(sys.argv[1]):
    w=l.split()
    if w[0]=='v':V[int(w[1])]=[float(x) for x in w[2:]]
    else:T.append(tuple(map(int,w[1:])))
E=sorted({tuple(sorted(e)) for t in T for e in itertools.combinations(t,2)}); err=max(abs(np.linalg.norm(np.subtract(V[a],V[b]))-1) for a,b in E)
X={v:[Fr(x) for x in p] for v,p in V.items()}; s=lambda a,b:[x-y for x,y in zip(a,b)]
def o(w,x,y,z): a,b,c=s(x,w),s(y,w),s(z,w); return a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0])
bad=0
for e in E:
    for t in T:
        if set(e)&set(t) or any(max(V[e[0]][k],V[e[1]][k])<min(V[v][k] for v in t) or min(V[e[0]][k],V[e[1]][k])>max(V[v][k] for v in t) for k in range(3)):continue
        p,q=X[e[0]],X[e[1]];a,b,c=(X[v] for v in t);u,v=o(a,b,c,p),o(a,b,c,q)
        if u*v>0:continue
        x=[o(p,q,a,b),o(p,q,b,c),o(p,q,c,a)]; bad+=all(z>=0 for z in x) or all(z<=0 for z in x)
deg={v:sum(v in t for t in T) for v in V}; print(sys.argv[1],'faces',len(T),'corners with seven',sum(d==7 for d in deg.values()),'most',max(deg.values()),'edges with >2 faces',sum(sum(set(e)<=set(t) for t in T)>2 for e in E),'edge error %.0e'%err,'crossings',bad)
