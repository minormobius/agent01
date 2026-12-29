"""Worst lateral step using just the parent substitution, without the owner's topology."""
from itertools import product
windows=set()
for w in product((1,2),repeat=6):
    if any(a==b==2 for a,b in zip(w,w[1:])):continue
    # Each parent contributes a shared start followed by 1 or 2 private sites.
    gaps=sum(([2]+[3]*(3-a) for a in w),[])
    for i in range(4-w[0]):windows.add(tuple(gaps[i:i+8]))
assert len(windows)==10
dist=[]
for w in sorted(windows):
    assert all(a+b>4 for a,b in zip(w,w[1:]))
    k=next(i+1 for i in range(7) if w[i:i+2]==(3,3))
    dist.append(sum(w[:k]))
    print(''.join(map(str,w)),dist[-1])
# v to first shared strictly to its right <= 3. At B inspect both fans.
R=3+max(dist)+3
assert R<=32
# With arbitrary choices of inward parents, d -> floor(d/2)+1+R
# has a forward-invariant interval [0, 2R+2].
width=2*R+2
assert all(d//2+1+R<=width for d in range(width+1))
print('radius',R,'ancestry',width,'reverse multiplicity',2*width+2)
