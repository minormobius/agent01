"""A1 support enumeration and A2 exact cover on the torus. Pure Python."""
from itertools import product
from collections import Counter
import json

def core(m):
    # Each value of each coordinate can be assigned to one of two axes.
    # If unused, either assignment extends the feasible set.
    options = range(1 << m)
    best = -1
    for masks in product(options, repeat=3):
        a,b,c = map(int.bit_count, masks)
        best = max(best, min(b*(m-c), c*(m-a), a*(m-b)))
    return best

def witness(m):
    used = set()
    for a in range(3):
        lines = 0
        for i in range(m//2):
            for j in range(m//2, m):
                lines += 1
                for v in range(m):
                    q = (v,i,j)
                    xyz = q[-a:]+q[:-a]
                    assert xyz not in used
                    used.add(xyz)
        assert lines == m*m//4
    return lines

def torus(n):
    points = list(product(range(n), repeat=3))
    lines = {}
    incident = {p:[] for p in points}
    for a in range(3):
        for u,v in product(range(n), repeat=2):
            k = (a,u,v)
            lines[k] = {p for p in points if p[(a+1)%3]==u and p[(a+2)%3]==v}
            for p in lines[k]: incident[p].append(k)
    def covers(rest, selected):
        if not rest:
            yield frozenset(selected)
            return
        for k in incident[min(rest)]:
            if lines[k] <= rest:
                yield from covers(rest-lines[k],selected+[k])
    actual = set(covers(set(points),[]))
    target = set()
    for a in range(3):
        for seq in product([(a+1)%3,(a+2)%3],repeat=n):
            target.add(frozenset(k for k,L in lines.items() if all(seq[p[a]]==k[0] for p in L)))
    assert target==actual and len(actual)==3*2**n-3
    return dict(count=len(actual),number_of_deleted_directions=dict(Counter(len({k[0] for k in s}) for s in actual)))

def counterexample():
    # Partition the 4-torus into eight 2 x 2 x 2 boxes. Remove two square
    # boundaries in each box, normal to a direction that varies by box.
    V=list(product(range(4), repeat=3))
    kept={p:set() for p in V}
    dropped=Counter()
    for p in V:
        normal=sum(i//2 for i in p)%3
        for a in range(3):
            u=list(p)
            u[a]=(u[a]+1)%4
            q=tuple(u)
            if a!=normal and p[a]%2==0:
                dropped[a]+=1
            else:
                kept[p].add(q)
                kept[q].add(p)
    seen={V[0]}
    while True:
        new=seen.union(*(kept[v] for v in seen))
        if new==seen: break
        seen=new
    assert all(len(k)==4 for k in kept.values()) and len(dropped)==3 and len(seen)==64
    return dict(connected=len(seen),degree=4,removed_by_axis=dict(dropped))

if __name__=='__main__':
    print(json.dumps(dict(A1_exhaustive=[core(n) for n in range(1,6)],A1_construction=[witness(m) for m in range(1,9)],
       signal_share=18/66,relative_share=.25/(18/66),A2=torus(4),degree_only=counterexample()),indent=2))
