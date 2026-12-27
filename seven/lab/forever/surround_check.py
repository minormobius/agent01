"""Check surround.json: accordions whose five corners O, A, B, C, D are all complete. Written apart from surround.cpp, which found them.

    python surround_check.py      (needs numpy and scipy)

The crossing tests are exact on the stored coordinates; edge lengths and distances are floating point.
"""
import json, os, itertools, numpy as np
from fractions import Fraction
N="O A B C D E1 E2 E3 P Q R S K L J A1 A2 A3 D1 D2 D3".split(); I={n:i for i,n in enumerate(N)}
LK={'O':'A B C D E1 E2 E3','B':'C O A P Q R S','C':'D O B S K L J','A':'P B O E3 A1 A2 A3','D':'E1 O C J D1 D2 D3'}
T=set()
for v,l in LK.items():
    l=l.split(); assert len(set(l))==7
    for a,b in zip(l,l[1:]+l[:1]): T.add(frozenset((v,a,b)))
T=[tuple(sorted(t)) for t in T]; E=sorted({tuple(sorted(e)) for t in T for e in itertools.combinations(t,2)})
print('faces',len(T),'edges',len(E),'vertices',len({v for t in T for v in t}),'euler',21-len(E)+len(T))
# every edge at most two faces; every other vertex link a path
assert all(sum(set(e)<=set(t) for t in T)<=2 for e in E)
def det(a,b,c): return a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0])
def crosses(p,q,t): # exact signs on the rounded coordinates
    s=lambda a,b:[x-y for x,y in zip(a,b)]; a,b,c=t; o=lambda w,x,y,z:det(s(x,w),s(y,w),s(z,w))
    u,v=o(a,b,c,p),o(a,b,c,q)
    if u*v>0: return False
    x=[o(p,q,a,b),o(p,q,b,c),o(p,q,c,a)]; return all(z>=0 for z in x) or all(z<=0 for z in x)
def hull(X,Y,n=4000): # distance between two triangles/segments by projected alternating minimisation (Gilbert)
    from scipy.optimize import nnls
    M=np.array([x-y for x in X for y in Y]); w=1e4; A=np.vstack([M.T,w*np.ones(len(M))]); l,_=nnls(A,np.r_[0,0,0,w]); l/=l.sum(); return np.linalg.norm(M.T@l)
for X in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'surround.json')))['fits']:
    X=np.array(X); err=max(abs(np.linalg.norm(X[I[a]]-X[I[b]])-1) for a,b in E); assert err<1e-10
    Xf=[[Fraction(float(v)) for v in r] for r in X]; hit=[(e,t) for e in E for t in T if not set(e)&set(t) and crosses(Xf[I[e[0]]],Xf[I[e[1]]],[Xf[I[v]] for v in t])]
    idn=lambda v:{'A':'C','D':'B'}.get(v,v); a=b=9
    for s,t in itertools.combinations(T,2):
        for r in range(8):
            # give each shared vertex to one side
            sv=sorted(set(s)&set(t)); 
            if r>=2**len(sv): break
            x=[v for v in s if v not in sv or r>>sv.index(v)&1]; y=[v for v in t if v not in sv or not r>>sv.index(v)&1]
            if not x or not y: continue
            d=hull(X[[I[v] for v in x]],X[[I[v] for v in y]]); a=min(a,d)
            if not {idn(v) for v in x}&{idn(v) for v in y}: b=min(b,d)
    assert not hit; print('edge error %.1e'%err,'crossings',len(hit),'gap %.5f'%a,'other pairs %.4f'%b,'|AC| %.5f |BD| %.5f'%(np.linalg.norm(X[1]-X[3]),np.linalg.norm(X[2]-X[4])))
