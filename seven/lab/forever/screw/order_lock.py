"""Certificates for the obstruction at a mouth in order_lock.md.

All field comparisons certify a sign by rational enclosure or exact equality.
Run with python3 -BS order_lock.py from this directory.
"""

from fractions import Fraction as Q
from itertools import combinations
from json import loads
from pathlib import Path
from runpy import run_path

from order_flat import certify, cross, delta, dot, norm, normal, number


def nonnegative(a):
    return a == number(0) or a.lower() > 0


def dual_basis(M):
    """Inward dual rays without division by the determinant."""
    rays = []
    for i in range(3):
        x = cross(M[(i+1) % 3], M[(i+2) % 3])
        if dot(x, M[i]).lower() < 0:
            x = tuple(-c for c in x)
        if dot(x, M[i]).lower() <= 0:
            return None
        assert all(dot(x, M[k]) == number(0) for k in range(3) if k != i)
        rays.append(x)
    return rays


def strong(e, M):
    """Does the cone force -e.u >= |u|/2 ?"""
    rays = dual_basis(M)
    return rays is not None and all(
        (-dot(e, x)).lower() > 0 and nonnegative(4*dot(e, x)*dot(e, x)-norm(x))
        for x in rays)


def transverse(e, M):
    """Projections of the unit normals contain the radius 1/3 disk."""
    H = []
    for n in M:
        c = dot(n, e)
        # The raw normals have length sqrt(3)/2.
        if not (nonnegative(-c) and nonnegative(number(Q(1, 2))-c*c)):
            return False
        H.append(tuple(t-c*v for t, v in zip(n, e)))
    signs = []
    for i, j in ((0, 1), (1, 2), (2, 0)):
        a, b = H[i], H[j]
        det = dot(e, cross(a, b))
        if det.lower() > 0:
            signs.append(1)
        elif (-det).lower() > 0:
            signs.append(-1)
        else:
            return False
        # Squared in-plane distance to the line through a,b >= 1/12.
        if not nonnegative(12*det*det-norm(delta(a, b))):
            return False
    return len(set(signs)) == 1


def base():
    links, mouths, N, patches = certify()
    normals = {f: normal(f, center) for f, center in patches}
    rims = {frozenset(e) for f in mouths for e in combinations(f, 2)}
    assert len(rims) == 12
    count = weak = tight = 0
    for v, link in links.items():
        n = [normals[f] for f in link]
        for m in n:
            a = dot(m, N[v])
            assert a.lower() > 0
            assert (25*a*a-4*norm(m)*norm(N[v])).lower() > 0
        for w in set().union(*link)-{v}:
            e = delta(w, v)
            assert norm(e) == number(1)
            if frozenset((v, w)) not in rims:
                # Exhibit a feasible direction even for the seven weak
                # inequalities with nonnegative projection onto this step.
                feasible = []
                for a, b in combinations(n, 2):
                    for x in (cross(a, b), cross(b, a)):
                        if norm(x).lower() > 0 and all(nonnegative(dot(x, m)) for m in n):
                            feasible.append(dot(x, e))
                assert any(x.lower() > 0 for x in feasible)
                weak += 1
                continue
            assert (-dot(e, N[v])).lower() > 0
            triples = [M for M in combinations(n, 3) if strong(e, M) and transverse(e, M)]
            assert triples
            # Check sharpness of 1/2 even with all seven inequalities.
            assert any(4*dot(x, e)*dot(x, e) == norm(x) and all(nonnegative(dot(x, y)) for y in n)
                       for x in dual_basis(triples[0]))
            tight += 1
            count += 1
    assert (count, weak, tight) == (24, 60, 24)
    print("24 directed mouth spokes, half bound sharp on all 24")
    print("24 transverse disks of radius 1/3, 60 other spokes with a positive direction")


def tolerances():
    # delta=1/50. k bounds the affine error derivative. m=k/(1-k).
    d = Q(1, 50)
    k = Q(463, 10000)
    m = Q(49, 1000)
    assert 16*d*d < 3*k*k and k < Q(2, 5)
    assert k/(1-k) < m
    assert (d*Q(5, 2))**2 < Q(1, 12)  # clearance at the centroid
    b = Q(6, 5)
    assert m*(b+Q(1, 2)) < (b-1)/2
    assert ((1+m)*(b+Q(1, 2))*2*d)**2 < Q(3, 4)
    c = Q(8, 25)
    assert (4*b*b+1)*m*m < (Q(2, 5)*c)**2
    # sin(pi/6 - asin c) > .196, without trig or floating point.
    alpha = Q(196, 1000)
    assert Q(8661, 10000)**2 > Q(3, 4)
    assert 1-c*c > (2*(alpha+Q(8661, 10000)*c))**2
    assert (alpha-2*d)/(1+2*d) == Q(3, 20)
    # At delta=1/12, k=1/(3 sqrt(3)).
    assert Q(1, 27) < Q(2, 5)**2
    assert 35-6-12 > 0 and (35-6-12)**2 > 4*6*12
    print("Finite pair radius 1/50, length coefficient 3/20")
    print("Accumulation excluded up to vertex error 1/12")


def third_ring():
    # Use the lab's disk indices. Up to dihedral relabeling the root has
    # mouth neighbors 1 and 5. The three sectors from one to the other
    # on the tunnel side determine how the mouth continues.
    lab = Path(__file__).resolve().parents[2]
    disk = run_path(str(lab / "disk.py"))["disk"]
    n, triangles, rings = disk(3)
    assert n == 85 and len(triangles) == 112
    adj = [set() for _ in range(n)]
    for f in triangles:
        for v in f:
            adj[v].update(set(f)-{v})

    def step(a, v, turn):
        successor = {}
        for f in triangles:
            if v in f:
                k = f.index(v)
                successor[f[(k+turn) % 3]] = f[(k-turn) % 3]
        assert len(successor) == 7
        for _ in range(3):
            a = successor[a]
        return a

    checked = 0
    for turn in (-1, 1):
        for a in range(1, 8):
            b = step(a, 0, turn)
            left = step(0, a, -turn)
            right = step(0, b, turn)
            assert rings[left] == rings[right] == 2
            assert len({a, b, left, right}) == 4
            assert all(len(adj[i]) == 7 for i in (a, b, left, right))
            for i, j in ((a, right), (b, left)):
                assert (adj[i] | {i}).isdisjoint(adj[j] | {j})
            if (a, b) == (1, 5):
                assert (left, right) == (15, 24)
            checked += 1
    # An illustrative comparison with the saved three-ring result.
    saved = loads((lab / "sheets/unzipped_3.json").read_text(), parse_float=Q)
    assert [list(f) for f in triangles] == saved["T"]
    x = saved["P"]
    assert norm(delta(x[1], x[24])) > 4
    assert norm(delta(x[5], x[15])) > Q(179, 100)**2
    print(checked, "ring-3 markings, disk indices 1-15 and 24-5 checked")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    base()
    tolerances()
    third_ring()
