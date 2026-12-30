"""Exact signs of J on the seven faces of the swapped star: python3 -S crease.py STRIP LETTERS"""
import sys, pathlib; H = pathlib.Path(__file__).resolve(); sys.path[:0] = [str(H.parents[1]), str(H.parents[4] / "balanced")]
import sys
from swap_check import load
from check import reconstruct,cross,dot,sub,one,Q
from order import twist
from strip import extend,build
k,v,W=load(*sys.argv[1:3]); block,P=extend(k,[v]); n0=len(build(k)[1])
for a,w in enumerate(W):
    X,_,_,mv,h=reconstruct(w,block,P); tw=twist(h); out=[]
    nb={}
    for f in block:
        for i,(t,j) in enumerate(f):
            if t==v: 
                p,q=[(u,l-j) for u,l in (f[(i+1)%3],f[(i+2)%3])]
                x=[mv(X[u],l) for u,l in ((t,0),p,q)]; n=cross(sub(x[1],x[0]),sub(x[2],x[0]))
                s=[dot(n,(-tw*y,tw*z,one)) for z,y,_ in x]; assert all(c.lo>0 or c.hi<0 for c in s)
                nb[p]=(q,''.join('+' if c.lo>0 else '-' for c in s),all(u[0]<n0 for u in (p,q)), min(abs(c.lo)/Q for c in s)*1.1547)
    p=c=next(iter(nb)); 
    for _ in range(7): q,s,fr,m=nb[c]; out.append(('frame ' if fr else 'new ')+s+f' {m:.2f}'); c=q
    assert c==p; print(sys.argv[1],'letter','AB'[a] if a<2 else a,' | '.join(out))
