"""Exact algebraic and interval checks for order_flat.md. No dependencies."""

from collections import Counter
from dataclasses import dataclass
from fractions import Fraction as Q
from itertools import combinations, product
from math import isqrt


@dataclass(frozen=True)
class Field:
    """Rational coefficients on 1, sqrt(2), sqrt(5), sqrt(10)."""

    c: tuple

    def __add__(self, b):
        return Field(tuple(x+y for x, y in zip(self.c, number(b).c)))

    __radd__ = __add__

    def __neg__(self):
        return Field(tuple(-x for x in self.c))

    def __sub__(self, b):
        return self + (-b)

    def __rsub__(self, b):
        return b + (-self)

    def __mul__(self, b):
        out = [Q(0)]*4
        for i, x in enumerate(self.c):
            if x:
                for j, y in enumerate(number(b).c):
                    if y:
                        out[i ^ j] += x*y*(1, 2, 5, 10)[i & j]
        return Field(tuple(out))

    __rmul__ = __mul__

    def __truediv__(self, n):
        assert type(n) is int
        return Field(tuple(x/n for x in self.c))

    def lower(self):
        scale = 10**12
        return self.c[0]+sum(x*Q(isqrt(m*scale**2)+(x < 0), scale)
                             for x, m in zip(self.c[1:], (2, 5, 10)))


def number(a):
    if isinstance(a, Field):
        return a
    return Field((Q(a), Q(0), Q(0), Q(0)))


def delta(p, q):
    return tuple(x-y for x, y in zip(p, q, strict=True))


def dot(p, q):
    return sum(x*y for x, y in zip(p, q, strict=True))


def norm(p):
    return dot(p, p)


def cross(p, q):
    a, b, c = p
    x, y, z = q
    return b*z-c*y, c*x-a*z, a*y-b*x


def vec(*c):
    return tuple(number(x) for x in c)


def normal(face, center):
    p, q, r = face
    n = cross(delta(q, p), delta(r, p))
    assert norm(n) == number(Q(3, 4))
    if dot(n, delta(p, center)).lower() < 0:
        n = tuple(-x for x in n)
    assert dot(n, delta(p, center)).lower() > 0
    return n


def certify():
    root2 = Field((Q(0), Q(1), Q(0), Q(0)))
    phi = (1+Field((Q(0), Q(0), Q(1), Q(0))))/2
    assert phi*phi == phi+1 and root2*root2 == number(2)
    s = (1+phi+root2)/3
    ri = (2+phi)/4  # squared circumradius
    ro = number(Q(1, 2))
    assert (s-Q(134, 100)).lower() > 0
    assert (Q(96, 100)**2-ri).lower() > 0
    assert (Q(71, 100)**2-ro).lower() > 0
    assert (3*s*s-4*ri).lower() > 0
    assert (2*s*s-4*ro).lower() > 0
    assert (11*s*s/4-Q(167, 100)**2).lower() > 0

    signs = tuple(product((-1, 1), repeat=3))
    tetra = [t for t in signs if t[0]*t[1]*t[2] == 1]
    O = vec(0, 0, 0)
    V = [v for i, j in product((-1, 1), repeat=2)
         for v in (vec(0, Q(i, 2), j*phi/2), vec(Q(i, 2), j*phi/2, 0),
                   vec(j*phi/2, 0, Q(i, 2)))]
    assert len(set(V)) == 12 and all(norm(p) == ri for p in V)
    edges = {frozenset((p, q)) for p, q in combinations(V, 2)
             if norm(delta(p, q)) == number(1)}
    tri = [t for t in combinations(V, 3)
           if all(frozenset(e) in edges for e in combinations(t, 2))]
    assert len(edges) == 30 and len(tri) == 20
    for f in tri:
        n = normal(f, O)
        assert all(dot(n, delta(f[0], v)).lower() > 0 for v in V if v not in f)

    # Cyclic coordinate permutations and the four even sign changes.
    def orbit(p, t, k):
        return tuple(t[i]*p[(i+k) % 3] for i in range(3))

    N = {orbit(vec(-phi/2, 0, Q(1, 2)), t, k):
         orbit(vec(-1, 1, Q(1, 4)), t, k) for t in tetra for k in range(3)}
    assert set(N) == set(V)
    assert all(norm(v) == number(Q(33, 16)) for v in N.values())
    mouths = []
    sides = []
    for t in tetra:
        D = tuple(i*s for i in t)
        center = tuple(x/2 for x in D)
        face = tuple(v for v in V if dot(v, t) == (1+phi)/2)
        assert len(face) == 3 and face in tri
        mouths.append(face)
        a = [delta(p, center) for p in face]
        assert all(norm(u) == ro for u in a)
        assert all(dot(u, v) == number(0) for u, v in combinations(a, 2))
        # Opposite vertices are D-p. Inversion supplies their directions.
        opp = tuple(delta(D, p) for p in face)
        N.update({q: tuple(-x for x in N[p]) for p, q in zip(face, opp)})
        for i in range(3):
            j, k = (i+1) % 3, (i+2) % 3
            sides.extend([((face[j], face[k], opp[i]), center),
                          ((opp[j], opp[k], face[i]), center)])
    assert Counter(p for f in mouths for p in f) == Counter(V)
    patches = [(f, O) for f in tri if f not in mouths] + sides
    assert len(patches) == 40
    links = {v: [] for v in V}
    least = Q(1)
    count = 0
    for f, center in patches:
        assert all(norm(delta(p, q)) == number(1) for p, q in combinations(f, 2))
        n = normal(f, center)
        for v in f:
            if v in links:
                links[v].append(f)
            least = min(least, dot(n, N[v]).lower())
            count += 1
    assert all(len(link) == 7 for link in links.values())
    assert least > Q(49, 100)
    print("20 supporting faces, 4 disjoint mouths, 24 tunnel sides")
    print("Positive incident determinants", count, "minimum >", Q(49, 100))
    # The projections on incident edges are uniformly nonzero.
    # Five at each vertex have signs incompatible with exact unit length.
    for v, link in links.items():
        adjacent = set().union(*link) - {v}
        assert len(adjacent) == 7
        opposed = 0
        for w in adjacent:
            e = delta(w, v)
            a, b = dot(e, N[v]), dot(e, N[w])
            assert min(max(x.lower(), (-x).lower()) for x in (a, b)) > Q(23, 100)
            opposed += (a*b).lower() < 0 and (-a*b).lower() > 0
        assert opposed == 5
    north = vec(-phi/2, 0, Q(1, 2))
    south = vec(-phi/2, 0, Q(-1, 2))
    assert frozenset((north, south)) in edges
    assert N[north][2] == -N[south][2] == number(Q(1, 4))
    print("84 directed spokes, axial products > 23/100 in magnitude, 5 of 7 opposed")
    # A six-cycle of diamond sites. Work in units of s.
    sites = [(0, 0, 0)]
    for k, i in enumerate((0, 1, 2, 0, 1, 2)):
        sites.append(tuple(x + (-1)**k*y for x, y in zip(sites[-1], tetra[i])))
    assert sites[-1] == sites[0] and len(set(sites)) == 6
    assert sum(norm(delta(p, q)) == 3 for p, q in combinations(sites[:-1], 2)) == 6
    assert 72*(Q(2236060, 10**6)-1) > 88
    print("Diamond hexagon", sites, "72 vertices, cut 72")
    return links, mouths, N, patches


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    certify()
