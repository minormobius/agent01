"""Labeled permutations and direct interlacing tests on the two end disks."""
from itertools import permutations,product
from collections import Counter
def fits(order,arcs):
    pos={x:i for i,x in enumerate(order)}
    for a,b in arcs:
        l,h=sorted([pos[a],pos[b]])
        for c,d in arcs:
            if (l<pos[c]<h)!=(l<pos[d]<h):return False
    return True

# 0..3 on P, 4..7 on Q. Add 8,9 on one exit and 10,11 on the other.
a=[(1,2),(5,6),(0,8),(4,9),(3,10),(7,11)]
b=[(0,1),(2,3),(4,5),(6,7)]
out=Counter()
for w in permutations(range(8)):
    rows=[tuple(x%4 for x in w if x//4==i) for i in range(2)]
    if any(p not in ((0,1,2,3),(3,2,1,0)) for p in rows):continue
    if not fits(w,b): continue
    for f,g in product(permutations((8,9)),permutations((10,11))):
        for ends in (f+g,g+f):
            if not fits(w+ends,a):continue
            assert rows[0]==rows[1]
            u=w if rows[0][0]==0 else w[::-1]
            word=''.join('PQ'[(x//4)^(u[0]//4)] for x in u)
            side=[(w.index(i)<w.index(i+4))^(i%2) for i in range(4)]
            flips=tuple(i for i in range(1,4) if side[i]!=side[i-1])
            out[word,flips]+=1
print(sum(out.values()),'labeled orders with exits')
for key,val in sorted(out.items()):print(key,val)
assert set(out)=={('PPPQQQQP',(1,2)),('PQQPPQQP',()),('PQQQQPPP',(2,3))}
