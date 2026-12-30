"""frame + letters A,B -> joint start for joint.cpp: python3 joint.py STRIP LETTERS OUT"""
import sys, pathlib; H = pathlib.Path(__file__).resolve(); sys.path[:0] = [str(H.parents[1]), str(H.parents[4] / "balanced")]
import sys
from swap_check import load
from check import reconstruct,Q
from strip import extend,build
k,v,W=load(sys.argv[1],sys.argv[2]); W=W[:2]; block,P=extend(k,[v]); n0=len(build(k)[1]); m=len(P)-n0
X=[reconstruct(w,block,P)[0] for w in W]
f=lambda p:[(c.lo+c.hi)/2/Q for c in p]
ren=lambda q,b:[(t+(m if b and t>=n0 else 0),j) for t,j in q]
old=[g for g in block if all(t<n0 for t,_ in g)]; new=[g for g in block if g not in old]
rows=P+[ren(p,1) for p in P[n0:]]; faces=[(0,g) for g in old]+[(1,g) for g in new]+[(2,ren(g,1)) for g in new]
with open(sys.argv[3],'w') as o:
    print(k,len(rows),len(faces),n0,m,v,W[0]['rise'][0]/W[0]['rise'][1],file=o)
    for p in rows: print(0,len(p),*[x for q in p for x in q],file=o)
    for g,q in faces: print(g,*[x for a in q for x in a],file=o)
    for p in X[0]+X[1][n0:]: print(*f(p),file=o)
