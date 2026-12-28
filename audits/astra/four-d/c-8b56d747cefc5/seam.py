"""Rebuild the eight-site rows and both interfaces by site name.
Use the original high precision positions, without Jet or matrix().
Also check the three shifted-center dual tests and the count crossings.
Run in seven/lab/forever/screw.
"""
from pathlib import Path
from itertools import combinations,combinations_with_replacement,product
from runpy import run_path
import json,sys
sys.path.insert(0,str(Path.cwd()))
from check import Q,rat,sub,scale,add,cross
from contact import positions
from strict_gap import geometry
from contact_lock import rows

read=lambda p:json.loads(Path(p+'.json').read_text())
unit=10**12
P=positions()
name={2:'AV-2',0:'AV0',1:'AV2',4:'W-2',3:'W0',6:'BV0',10:'BV-2',9:'BV2'}
tag={v:k for k,v in name.items()}
def normal(Y,i,j,k):
    return cross(sub(Y[j],Y[i]),sub(Y[k],Y[i]))
def mirror(k):
    if k.startswith('W'):return 'W'+str(-2-int(k[1:]))
    return k[:2]+str(-int(k[2:]))
def reflect(v):
    return (v[0],-v[1],v[2])
def reverse(row):
    return {mirror(k):reflect(v) for k,v in row.items()}

def bound(keys,terms,target=None):
    # Interval centers with doubled numerator, independent radii.
    err=0
    for k in keys:
        for j in range(3):
            c=r=0
            for row,mult in terms:
                if k in row:
                    a=row[k][j]
                    c+=mult*(a.lo+a.hi)
                    r+=abs(mult)*(a.hi-a.lo)
            if target and (k,j)==target[:2]:
                c-=2*Q*target[2]
            err+=abs(c)+r
    return -(-err//(2*Q))

def shared():
    g=[]
    edges={(1,2),(9,10)}
    for tri in [(0,1,2),(6,10,9)]:
        g.extend({name[i]:normal(P,*tri)} for i in tri)
    for tri in [(0,3,1),(0,2,4),(0,6,3),(0,4,6),(6,9,3),(6,4,10)]:
        g.extend({name[i]:normal(P,*tri)} for i in tri)
        edges.update(tuple(sorted(v)) for v in combinations(tri,2))
    assert (len(g),len(edges))==(24,15)
    return g+[{name[i]:sub(P[i],P[j]),name[j]:sub(P[j],P[i])}
              for i,j in sorted(edges)]
def interface(t):
    return [({'AV0':sub(P[0],P[2])},t[0]),({'BV0':sub(P[6],P[10])},t[7])]+[
        ({k:tuple(rat(int(i==j)) for j in range(3))},t[o+i])
        for k,o in [('AV2',1),('W0',4),('BV2',8)] for i in range(3)]
M=shared()
# Verify the reflected coefficients are again admissible rows of like type.
for m in (M[:24],M[24:]):
    for row in m:
        assert any(set(r)==set(reverse(row)) and
                   bound(tag,[(r,1),(reverse(row),-1)])<=1 and
                   all(max(abs(a.lo-b.hi),abs(a.hi-b.lo))*unit<Q
                       for k,v in r.items() for a,b in zip(v,reverse(row)[k]))
                   for r in m)
data=read('mixed_flaps')
modes=['00','01','10','11']
base=dict(zip(combinations_with_replacement(modes,2),data['base'],strict=True))
err=[]
for a,b in product(modes,repeat=2):
    w=base[tuple(sorted((a,b)))]
    assert min(w[:24])>0
    pieces=list(zip(M if a<=b else list(map(reverse,M)),w,strict=True))
    pieces+=interface(data[a]['target'])
    pieces+=[(reverse(r),v) for r,v in interface(data[b]['target'])]
    err.append(bound(tag,pieces))
print('16 direct residual ceilings, trillionths',err)
assert max(err)<300000
grids=[{64:3950,128:468,256:445,512:76},{64:3794,128:1207,256:4},
       {64:3950,128:468,256:445,512:76},{64:4040,128:224}]
assert all(sum((512//n)**2*k for n,k in grid.items())==512**2 for grid in grids)
print('Mixed leaves from recorded replay',sum(sum(g.values()) for g in grids))

# Reconstruct truncated rows and additional inequalities, using the shifted Y.
Y=geometry()
labels,g,e=rows(Y,separate_outer_tips=True)
keep=[k for k in labels if k not in ('AV4','AW2','BV4','BW2')]
def span(row):
    i,j=row
    return abs(int(i[2:])-int(j[2:])) if i[:2]==j[:2] and i[1]=='V' else 0
g=[r for r in g if set(r)<=set(keep)]
e=[r for r in e if set(r)<=set(keep) and span(r)<8]
assert (len(g),len(e))==(68,39)
for r in e:
    if span(r)==4:
        i,j=r
        assert i[:2]+str((int(i[2:])+int(j[2:]))//2) in keep
for j in (-2,0,2):
    one=g+[{'AV'+str(j):normal(Y,0,2,1)}]
    cost=[12]*len(one)
    if j==0:
        one.append({'AV2':sub(Y[2],scale(add(Y[0],Y[1]),rat(1,2)))})
        cost.append(60)
    cost.extend(9 if span(r)==4 else 4 for r in e)
    charges=[]
    w=read('three_copies')[str(j)]
    assert len(w)==108
    for t,weights in enumerate(w):
        assert min(weights[:len(one)])>=0
        terms=list(zip(one+e,weights,strict=True))
        target=(keep[t//6],t//2%3,10**10*(-1)**t)
        assert bound(keep,terms,target)<10000
        charges.append(sum(p*abs(q) for p,q in zip(cost,weights)))
    print('reversal at odd index',j-1,'charge <',max(charges)//10**10+1)
    assert max(charges)<96000*10**10

counts=run_path(str(Path(__file__).resolve().parents[1]/'c-f72896c319ee8'/'bounds.py'))['counts']
for cap,check in [(36*2*1200000000**4*(100000000*320000000)**3,245),
                  (3*36*2*(10000000*32000000)**3,145)]:
    n=lambda k:-(-counts(k)[2]//(512*k))
    print('first radius', next(k for k in range(2,check) if n(k)>cap),
          'ppm ceiling at',check,-(-10**6*cap//n(check)))
