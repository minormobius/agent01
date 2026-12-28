"""Six flattened faces. Exact linear proof in differential barycentric coordinates."""
from fractions import Fraction as F
from itertools import combinations

def unit(a,i):
    return [int((b,j)==(a,i%3)) for b in range(4) for j in range(3)]
def combine(p,q,k=1):
    return [a+k*b for a,b in zip(p,q,strict=True)]
def rank(rows):
    basis={}
    for v in rows:
        v=list(map(F,v))
        for i,r in sorted(basis.items()):
            v=combine(v,r,-v[i])
        j=next((i for i,a in enumerate(v) if a),None)
        if j is not None:basis[j]=[a/v[j] for a in v]
    return len(basis)

# F0..F5 with vertices V0..V7. Unknowns at V2..V5.
# Renumber these four as 0..3. Differential barycentrics sum to zero.
eq=[[int(a==b) for b in range(4) for j in range(3)] for a in range(4)]
for a,b in combinations(range(4),2):
    if b-a>2:continue
    def side(i):return combine(unit(i,a),unit(i,b),-1)
    eq.append(combine(side(a),side(b),-1))
# Hinges i=-1..3. At the two end hinges use only the inner
# endpoint. Thus all tests involve only these four vertices.
assert rank(eq)==9
print('tangent dimension',12-rank(eq))
ge=[]
for i in range(-1,4):
    for v in [i,i+1]:
        if 0<=v<4:
            ge.append([x*(1 if i%2 else -1) for x in unit(v,i+2)])
# Replace the two omitted endpoint tests by an explicit positive dependence
# on the eight available tests. Rows in order by hinge then endpoint.
dep=[0]*12
for a,w in zip(ge,[4,1,1,1,1,1,1,4],strict=True):dep=combine(dep,a,w)
print('rank with weighted row',rank(eq+[dep]),'rank with all rows',rank(eq+ge))
assert rank(eq+[dep])==9 and rank(eq+ge)==12
# The two monotone layer sequences can reverse relative order at each
# successive height only if both have the same increasing direction.
valid=0
for pos in combinations(range(12),6):
    for s,t in ((1,1),(1,-1),(-1,1),(-1,-1)):
        a=pos[::s];b=tuple(i for i in range(12) if i not in pos)[::t]
        if all((a[i]>b[i])!=(a[i-1]>b[i-1]) for i in range(1,6)):
            assert s==t
            valid+=1
print('alternating interleavings (with both directions)',valid)
# Ordered gaps. Reversal carries adjacency in full intervals.
def edges(w):return {tuple(sorted(p)) for p in zip(w,w[1:])}
for n in (6,20,100):
    w=list(range(n))
    z=[x^1 for x in w]
    assert edges(w)==edges(w[::-1])
    print(n,'labels, lost adjacencies for adjacent swaps',len(edges(w)-edges(z)))
