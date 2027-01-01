"""Patch inventory and exact tests of the necessary cyclic orders."""
from itertools import combinations, permutations, product

# P,Q,U,V denote A', B', X', x'. Distinguish occurrences even at a shut fold.
rings = {'B':'CYXAxNy', 'C':'PZWYByz', 'P':'QUZCzMV'}


def rot(word):
    return {word[j:]+word[:j] for j in range(len(word))}


def faces(words):
    return {min(rot(word)) for word in words.split()}


def star(center):
    ring = rings[center]
    return faces(' '.join(center+ring[j-1]+ring[j] for j in range(len(ring))))


def vertices(patch):
    return set(''.join(patch))


def order_tests():
    C,P,B = map(star,'CPB')
    allfaces = C|B|P
    acute = C|faces('PQU PUZ BYX')
    early = C|faces('BYX BXA BAx')
    strip = faces('PQU PUZ CPZ CZW CWY')
    chain = faces('CWY CYB BYX')
    gate = P|chain|faces('CZW')
    primed = P|C|faces('BYX')
    matched = primed | early
    assert (len(C),len(early),len(acute),len(gate),len(B|C),len(primed),
            len(matched),len(allfaces))==(7,10,10,11,12,13,15,17)
    assert strip < acute < primed and strip < gate < primed
    assert early < (B|C) and primed < matched < allfaces
    assert allfaces-matched==faces('BxN BNy')
    assert set('AxN').isdisjoint(vertices(primed))
    assert vertices(P)&vertices(chain)==set('C')
    assert vertices(early- C)&set('PQUV')==set()
    assert vertices(acute).isdisjoint('AxVMN')
    change = str.maketrans('BPQAXUxVYZyzMN','PBAQUXVxZYzyNM')
    flip = lambda s: {min(rot(w.translate(change)[::-1])) for w in s}
    assert flip(allfaces)==allfaces
    assert flip(matched)=={s for s in allfaces if 'M' not in s}

    def edge_check(patch,edge,other):
        directed = {w[:2]:w[2] for tri in patch for w in rot(tri)}
        assert len(directed)==3*len(patch)
        assert {directed[edge],directed[edge[::-1]]}==set(other)

    def cross(patch,edge,triangle):
        assert any(set(edge)<=set(q) for q in patch)
        assert faces(triangle)<=patch and set(edge).isdisjoint(triangle)

    edge_check(C,'CP','Zz')
    edge_check(C,'CY','WB')
    edge_check(early,'BX','YA')
    edge_check(early,'BA','Xx')
    edge_check(early,'BY','CX')
    edge_check(gate,'PQ','UV')
    for triangle in ['CzP','CYB']:
        cross(C,'ZW',triangle)
    cross(primed,'VM','PQU')
    cross(gate,'PZ','BYX')
    cross(gate,'ZW','CzP')
    cross(gate,'zM','CPZ')
    # At the repeated spoke only its two slots may close.
    # With X=C excluded, closed joins away from BX at complete B
    # and away from the open flanks at P can still be admitted.
    for center,may,need in [('C','PY','PY'),('B','CXxNy','X'),('P','QC','QC')]:
        ring = rings[center]
        for h in product([0,1],repeat=7):
            if sum(h)%2 or any(h[j] and v not in may for j,v in enumerate(ring)):
                continue
            if all(not h[j] or h[j-1] or h[(j+1)%7] for j in range(7)):
                assert not any(h[ring.index(t)] for t in need)
    print("Actual subpatches: 7, 10+10, 11, 12, 13, 15, 17. Omitted pair BxN and BNy")
    print("Gate chain and primed star share only C. Exchange omits the M pair")


def separates(word):
    # Give the exits their cyclic order as vertices of a convex polygon
    # on the parabola, then check for properly intersecting chords.
    def area(i,j,r):
        return (j-i)*(r-i)*(r-j)
    chords = [[j for j,t in enumerate(word) if t==s] for s in set(word)]
    for (p,q),(u,v) in combinations(chords,2):
        if area(p,q,u)*area(p,q,v)<0 and area(u,v,p)*area(u,v,q)<0:
            return False
    return True


def disks():
    # AB exits near T have labels 0,1 for BYX and 2,3 for BXA.
    # BX joins the legs in the same copy, i.e. equal parity.
    for early in [True,False]:
        ab,both = set(),set()
        for zero,alpha,near in product(permutations([0,1]),permutations([2,3]),permutations(range(4))):
            seq = zero+alpha+near if early else zero+near+alpha
            if not separates(seq):
                continue
            ab.add(near)
            if separates([j%2 for j in near]):
                both.add(near)
        assert (len(ab),len(both))==(4,2)
        assert all((s[0]>=2)==early and s[0]//2==s[1]//2 for s in ab)
        assert all((s.index(0)<s.index(1))!=(s.index(2)<s.index(3)) for s in both)
        print("alpha", "<" if early else ">", "T: surviving orders",sorted(both))
    # Gate: the BY leg precedes the primed leg at their common T exit.
    assert [w for w in ('YP','PY') if separates('Y'+w+'P')]==['YP']


if __name__=='__main__':
    order_tests()
    disks()
