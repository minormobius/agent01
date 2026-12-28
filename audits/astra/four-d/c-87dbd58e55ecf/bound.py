"""At the contact_lock.md pin, from seven/lab/forever/screw.
Reuse interval template and rows, reconstruct their incidence independently.
"""
import sys,json
from pathlib import Path
from itertools import combinations
from collections import Counter
sys.path.insert(0,str(Path.cwd()))
from check import Q,rat,add,scale,dot,cross,sub
from contact import positions,origin,MIRROR,T,CAPS,rates,normal
from contact_lock import rows

Y=positions()
G,U=rates(Y)
def minimum(field):
    return min(dot(normal(Y,f),field[i]).lo for f in T for i in f if i<len(field))
r1,r2=[cross(sub(Y[i],Y[6]),sub(Y[j],Y[6])) for i,j in [(9,3),(10,4)]]
# Use a specific pair of coordinate rotations.
minors=[max(0,x.lo,-x.hi) for x in cross(r1,r2)]
print('rotation minors, absolute lower in millionths',[x*10**6//Q for x in minors])
print('min G and U normal products in millionths',[minimum(v)*10**6//Q for v in (G,U)])
assert max(minors)>Q//20 and minimum(G)>Q//5 and minimum(U)>Q*8//100

labels,ge,eq=rows(Y)
H=10**12
weights=json.loads(Path('contact_lock.json').read_text())
assert len(labels)==22 and len(ge)==76 and len(eq)==51
assert min(weights[:len(ge)])>=H and max(map(abs,weights))<=56*H
def encloses(a,b):
    return all(max(u.lo,v.lo)<=min(u.hi,v.hi) for u,v in zip(a,b))
# Generate faces in physical indices, using common names at the join.
def V(side,i):return side+'V'+str(i)
def W(side,i):return ('' if i in (0,-2) else side)+'W'+str(i)
def E(side,i):return side+'E'+str(i) if i else V('B' if side=='A' else 'A',0)
expected={}
normals=[]
edges={}
def edge(x,y,err):
    pair=tuple(sorted((x,y)))
    edges[pair]=min(edges.get(pair,err),err)
for side in 'AB':
    for i in range(-4,5,2):
        for k,key,base,offsets in [('V',V,0,(0,2,1)),('W',W,3,(0,1,2)),('E',E,6,(0,2,1))]:
            if k=='W' and i==4 or k=='E' and abs(i)==4: continue
            x=key(side,i)
            p=base+offsets[i%3]
            tag=p if side=='A' else MIRROR[p]
            assert expected.setdefault(x,tag)==tag
        normals.append((V(side,i),normal(Y,(0,1,2) if side=='A' else (6,10,9))))
    for i,j in combinations(range(-4,5,2),2):
        if (i-j)%3==0:continue
        # Walk in threes to an actual edge, using both common neighbors.
        h=i
        while j-h>2:
            a,b=h+1,h+2
            assert -4<=a<b<=4 and j%3 in (a%3,b%3)
            assert max(a-h,b-h,h+3-a,h+3-b)==2
            h+=3
        assert 1<=j-h<=2
        edge(V(side,i),V(side,j),4+8*((h-i)//3))
expected.update({'X2':14,'X-2':15})
assert expected==labels
def face(*t):
    ids=tuple(expected[x] for x in t)
    f,=[f for f in T+CAPS if set(f)==set(ids)]
    n=normal(Y,f)
    normals.extend((x,n) for x in t)
    for a,b in combinations(t,2):edge(a,b,4)
for s in 'AB':
    for i in (-4,-2,0,2):face(W(s,i),V(s,i),V(s,i+2))
    for i in (-2,0,2):
        if i==0 and s=='B':continue
        for j in (i,i-2):face(E(s,i),V(s,i),W(s,j))
    for i in (2,-2):face('X'+str(i),E(s,i),W(s,min(i,0)))
for row in ge:
    (x,n),=row.items()
    k=next(k for k,(a,b) in enumerate(normals) if x==a and encloses(n,b))
    normals.pop(k)
assert not normals and len(edges)==len(eq)==len({tuple(sorted(r)) for r in eq})
errors=[25]*len(ge)
for row in eq:
    a,b=sorted(row)
    assert encloses(sub(Y[labels[a]],Y[labels[b]]),row[a])
    assert encloses(sub(Y[labels[b]],Y[labels[a]]),row[b])
    errors.append(edges[a,b])
print('row errors in eta M units',sorted(Counter(errors).items()))
# Accumulate at integer weights before division.
tot={x:origin for x in labels}
for w,row in zip(weights,ge+eq,strict=True):
    for key,a in row.items():tot[key]=add(tot[key],scale(a,rat(w)))
res=sum(max(abs(a.lo),abs(a.hi)) for r in tot.values() for a in r)
assert res*5*10**10<H*Q
print('l1 residual upper in 1e-15 units',-(-res*10**15//(H*Q)))
cost=sum(abs(w)*a for w,a in zip(weights,errors,strict=True))
print('sum of weighted row error bounds, ceiling',-(-cost//H))
# Bounds below in units of delta = eta M + 2e-11 D.
budget=[max(25,-(-cost//w)) for w in weights[:len(ge)]]+errors[len(ge):]
upper={}
for step in range(2):
    new={}
    for x in labels:
        usable=[]
        for row,b in zip(ge+eq,budget,strict=True):
            if x not in row or not (row.keys()-{x})<=upper.keys():continue
            usable.append((row[x],b+sum(upper[y] for y in row if y!=x)))
        for (a,i),(b,j),(c,k) in combinations(usable,3):
            det=dot(a,cross(b,c))
            lo=max(det.lo,-det.hi)
            if lo<=Q//5:continue
            # Cross-product cofactor lengths <= 1 by the exact template.
            val=-(-(i+j+k)*Q//lo)
            if x not in new or val<new[x]:new[x]=val
    upper.update(new)
    print('stage',step+1,'controlled',len(upper),'max coefficient',max(upper.values()))
    assert len(upper)==(12,22)[step]
K=max(upper.values())
assert K<5*10**10
print('absorbed coefficient, ceiling',-(-K*5*10**10//(5*10**10-K)))
