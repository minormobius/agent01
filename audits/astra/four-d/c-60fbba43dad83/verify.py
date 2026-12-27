"""Independent determinant identities by polynomial interpolation, and
combinatorics of deletions. Run from the pinned fanlimit directory."""
import sys
from pathlib import Path
from itertools import combinations,product
from fractions import Fraction as F
from collections import Counter
from math import atan,degrees

def det(a,b,c):
    x,y,z=a
    u,v,w=b
    p,q,r=c
    return x*(v*r-w*q)+y*(w*p-u*r)+z*(u*q-v*p)
def sub(a,b): return tuple(x-y for x,y in zip(a,b))
def neg(a): return tuple(-x for x in a)
def vol(a,b,c,d): return det(sub(b,a),sub(c,a),sub(d,a))
def minors(points,signs,f):
    return [s*f(*(points[:i]+points[i+1:])) for i,s in enumerate(signs)]

zero=(0,0,0)
basis=[(1,0,0),(0,1,0),(0,0,1),zero]
# Every component is multi-affine in the vectors when v=r=1. Each
# nonzero factor is exhibited by moving E or Y along its own ray.
for eta,C,X,z in product(basis,repeat=4):
    for v,r in product((0,1),repeat=2):
        E=tuple(v*a for a in eta)
        Y=tuple(a+r*b for a,b in zip(C,z))
        assert minors([E,C,zero,X,Y],[1,-1,-1,1,-1],vol)==[
            r*det(neg(C),X,z),v*det(eta,X,Y),r*det(sub(E,C),sub(X,E),z),
            v*r*det(eta,C,z),v*det(C,eta,X)]
        # Q=C+r*z, R=X, fourth ray eta
        assert minors([Y,X,C,eta],[1,-1,-1,1],det)==[
            det(X,C,eta),-r*det(z,C,eta),-det(Y,X,eta),r*det(z,X,C)]
x=F(13,16)
assert (x-1)/(x+1)==-F(3,29)
bounds=[(1+x)/(1-x) for x in (F(360,512),F(417,512))]
assert bounds==[F(109,19),F(929,95)]
print('minor identities OK, degree endpoints',*[2*degrees(atan(x)) for x in bounds+[F(19,1024)]])

# Independent shell growth. A rim vertex is either a tip (one private
# neighbor needed) or an interior point of a fan (two needed).
shell=list(range(1,8))
tips=set()
T={(0,i,i%7+1) for i in shell}
count=8
for _ in range(6):
    new=list(range(count,count+len(shell)))
    count+=len(shell)
    path=[]
    for j,i in enumerate(shell):
        T.add((i,new[j],shell[(j+1)%len(shell)]))
        q=count+2-int(i in tips)
        fan=[new[j-1],*range(count,q),new[j]]
        count=q
        path.extend(fan[:-1])
        for a,b in zip(fan,fan[1:]): T.add((i,a,b))
    shell,tips=path,set(new)
T={tuple(sorted(f)) for f in T}
edges={e for f in T for e in combinations(f,2)}
old=set(range(1625))-{1496}
fresh={2422,2423,3924}
need={v for f in T if 921 in f for v in f}-fresh
assert need=={566,567,921,1494,1495}
sys.path.insert(0,str(Path.cwd()))
from neighbors import EAST
support={v for w in EAST for v in w if v not in fresh}|need
assert support<=old and len(support)==33
print('outside, mandatory, remaining',len(old-support),len(need),len(support-need))
for v in (219,223,347,348,596):
    labels=old-{v}|fresh
    fs={f for f in T if labels.issuperset(f)}
    n=Counter(i for f in fs for i in f)
    bare={e for e in edges if labels.issuperset(e)}-{e for f in fs for e in combinations(f,2)}
    assert all(set(e)<=old for e in bare) and n[921]==7
    print('deletion',v,len(fs),'bare',len(bare),'stars',sum(n[i]==7 for i in range(232,617)))
def adj(i): return {v for e in edges if i in e for v in e if v!=i}&old
left,right=adj(567),adj(568)
forced={348,567,568,922,1497}
assert left&right=={348}
assert {567,568,1497}.isdisjoint(left|right)
# Choose every triple of stationary labels on each side. A solution
# with fewer moves would keep four neighbors, already impossible.
removed=Counter()
for a,b in product(combinations(left,3),combinations(right,3)):
    fixed=set(a+b)
    moved=(left|right|forced)-fixed
    if fixed&forced or moved&set(range(232)): continue
    removed[len(moved)]+=1
assert removed=={9:30}
print('candidate minimum refits',dict(removed))
