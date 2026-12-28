"""Numerical rebuild from packed.json, and exact combinatorial window check.
Use the pinned screw directory as cwd. Requires sibling geometry.py.
"""
import sys,json
from pathlib import Path
from itertools import combinations
from collections import Counter
from decimal import Decimal as D, getcontext
sys.path[:0]=[str(Path.cwd()),str(Path(__file__).resolve().parents[1]/'c-5338e0c560500')]
import geometry as geo
from gates import template

data=json.loads(Path('packed.json').read_text())
B,P=template(data)
getcontext().prec=85
b=D(3).sqrt()/2
def turn(p,j):
    x,y,z=p
    for i in range(j%3):
        x,y=-x/2-b*y,b*x-y/2
    return x,y,z
geo.recipe=lambda _: (B,P)
geo.frame=lambda _: (D(0),(-D('0.5'),-b/3,D(0)),turn)
assert 'target' not in data
_,X,_,_=geo.place(data)
xy={}
reach={}
steps={}
for v,row in enumerate(P):
    for r in range(3):
        xy[v,r]=turn(X[v],r)
        reach[v,r]={0}
        steps[v,r]=set()
        for w,j in row:
            assert w<v
            d,k=divmod(r+j,3)
            reach[v,r].update(d+a for a in reach[w,k])
            steps[v,r].update(d+a for a in steps[w,k])
            steps[v,r].update(range(min(0,d),max(0,d)))
print('block offsets',sorted(set.union(*reach.values())))
print('step offsets',sorted(set.union(*steps.values())))
ts=set()
off={}
for r in range(3):
    for i,f in enumerate(B):
        a=tuple((v,(r+j)%3) for v,j in f)
        for p,q in combinations(range(3),2):
            e=geo.sub(xy[a[p]],xy[a[q]])
            assert abs(geo.dot(e,e)-1)<D('1e-65')
            if i:
                step=f[q][1]-f[p][1]
                assert off.setdefault((a[p],a[q]),step)==step
                assert off.setdefault((a[q],a[p]),-step)==-step
        ts.add(tuple(sorted(a)))
assert len(xy)==384 and len(ts)==499
# For a spine pair its band occurrence is contained in a central triple.
assert all(abs(d)==2 for ((p,r),(q,k)),d in off.items() if p==q==0)
# Round to a fine integer grid for a separate projected separation check.
G=10**20
p={k:(round(x*G),round(y*G)) for k,(x,y,z) in xy.items()}
def orient(i,j,k):
    a,b=p[i];c,d=p[j];e,f=p[k]
    return (c-a)*(f-b)-(e-a)*(d-b)
def axes(t):
    for i in range(3):
        a,b,c=t[i],t[i-2],t[i-1]
        yield (a,b) if orient(a,b,c)>0 else (b,a)
lines={t:list(axes(t)) for t in ts}
area=min(abs(orient(*t)) for t in ts)
def best(t,u,S):
    return max((-max(orient(i,j,k) for k in u if k not in S)
                for i,j in lines[t] if S<={i,j}),default=0)
mins=[area]*3
pairs=Counter()
for t,u in combinations(sorted(ts),2):
    S=set(t)&set(u)
    margin=max(best(t,u,S),best(u,t,S))
    pairs[len(S)]+=1
    mins[len(S)]=min(mins[len(S)],margin)
assert min(mins)>G**2//20000
print('pairs by common labels',sorted(pairs.items()))
print('min double area, capped strict margins (1e-9 units, floor)',
      [a*10**9//G**2 for a in [area]+mins])
