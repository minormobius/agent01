"""B1 and B7. Periodic FCC separation and stability of the tilted shadow."""
from itertools import product
from math import gcd
from fractions import Fraction
import json
import numpy as np
from lifts import faces,lab,step,P
from exact import dot

T=[(tuple(P[a]),tuple(P[a]+step[a,b]),tuple(P[a]+step[a,c])) for a,b,c in faces]
T=[[tuple(map(int,v)) for v in t] for t in T]
assert len(T)==56
span=[max(c)-min(c) for c in zip(*(v for t in T for v in t))]
normals=sorted([n for n in product(range(-3,4),repeat=3) if gcd(*n)==1],key=lambda n:dot(n,n))
tests=0
gap=Fraction(1)
for h in product(*(range(-((s+1)//4)*4,s+2,4) for s in span)):
    for t in T:
        b={tuple(i+j for i,j in zip(v,h)) for v in t}
        lo=[min(c) for c in zip(*b)]
        hi=[max(c) for c in zip(*b)]
        for a in T:
            if any(max(col)<l or min(col)>r for col,l,r in zip(zip(*a),lo,hi)): continue
            common=sorted(set(a)&b)
            for mask in range(1<<len(common)):
                left,right=set(a),b.copy()
                for j,v in enumerate(common): (right if mask>>j&1 else left).remove(v)
                if not left or not right: continue
                tests+=1
                for n in normals:
                    g=min(dot(p,n) for p in left)-max(dot(p,n) for p in right)
                    if g>0 and 3*g*g>=dot(n,n):
                        gap=min(gap,Fraction(g*g,dot(n,n)))
                        break
                else: raise AssertionError((left,right))

with np.load(lab/'sheets/base4_plain.npz') as f:
    L=f['L'][:3,:]
    u=f['u'][:,:3]
    assert int(f['seed'])==4
A=[[Fraction(float(a))-(i==j) for j,a in enumerate(row)] for i,row in enumerate(L)]
U=[[Fraction(float(v)) for v in row] for row in u]
norm2=sum(v*v for row in A for v in row)
diam2=max(sum((a-b)**2 for a,b in zip(x,y)) for x in U for y in U)
assert norm2<Fraction(1,100) and diam2<Fraction(1,16)
assert gap>=Fraction(1,3)
print(json.dumps(dict(span=span,projections=tests,unit_squared_gap_lower=str(gap/2),
    deviation_norm_squared=float(norm2),max_horizontal_shift_difference_squared=float(diam2),
    tilted_lower=0.9*(float(gap)/2)**.5-.25),indent=2))
