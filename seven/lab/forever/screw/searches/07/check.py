"""Exact checks of the three labelled frameworks. Standard library, side 12."""
from collections import Counter
from itertools import combinations, product
from math import isqrt, prod

# Coefficients of sqrt(d), d in D, indexed by masks on 2, 3 and 5.
D = (1, 2, 3, 6, 5, 10, 15, 30)


class K(tuple):
    def __new__(cls, n):
        return super().__new__(cls, (n,) + (0,)*7 if isinstance(n, int) else n)

    def __add__(self, other):
        return K(a+b for a, b in zip(self, K(other), strict=True))

    __radd__ = __add__

    def __neg__(self):
        return K(-a for a in self)

    def __sub__(self, other):
        return self + (-other)

    def __mul__(self, other):
        c = [0]*8
        for i, a in enumerate(self):
            if a:
                for j, b in enumerate(K(other)):
                    c[i ^ j] += a*b*D[i & j]
        return K(c)

    __rmul__ = __mul__

    def positive(self):
        # Integer lower bound on 10^9 times the real value.
        return sum(a*(isqrt(d*10**18) + (a < 0 and d != 1))
                   for a, d in zip(self, D, strict=True)) > 0


def root(d):
    return K(int(x == d) for x in D)


def vec(*x):
    return tuple(map(K, x))


def sub(a, b):
    return tuple(x-y for x, y in zip(a, b, strict=True))


def vsum(vectors):
    return tuple(map(sum, zip(*vectors, strict=True)))


def dot(a, b):
    return sum(x*y for x, y in zip(a, b, strict=True))


def cross(u, v):
    a, b, c = u
    x, y, z = v
    return b*z-c*y, c*x-a*z, a*y-b*x


def rank_mod(points, edges):
    # A full-rank image of the edge Jacobian certifies a nonzero minor over R.
    p = 71
    r, s, t = [next(x for x in range(p) if x*x % p == d) for d in (2, 3, 5)]
    basis = (1, r, s, r*s, t, r*t, s*t, r*s*t)
    pivots = {}
    for i, j in sorted(edges):
        row = [0]*(3*len(points))
        for k, x in enumerate(sub(points[i], points[j])):
            a = dot(x, basis) % p
            row[3*i+k], row[3*j+k] = a, -a % p
        for k, a in enumerate(row):
            if a:
                if k not in pivots:
                    pivots[k] = [v*pow(a, -1, p) % p for v in row]
                    break
                row[:] = [(v-a*w) % p for v, w in zip(row, pivots[k], strict=True)]
    return len(pivots)


def check_motion(normals, moments, centers):
    # Unit quaternion (1,2,2,4)/5. Use 25R and a scaled translation.
    # The algebraic identity holds even when the comparison disks are too
    # small for this rotation. This tests the identity, not disk overlap.
    axis = vec(2, 2, 4)

    def rot(v):
        return tuple(-23*x + 2*dot(axis, v)*u + 2*c
                     for x, u, c in zip(v, axis, cross(axis, v), strict=True))

    t = vec(5, -7, 11)
    total = K(0)
    for a, n, m in zip(centers, normals, moments, strict=True):
        # a = 3 * centroid. Multiply the comparison by 3 * 25^2.
        both = vsum([tuple(25*x for x in n), rot(n)])
        delta = sub(vsum([rot(a), tuple(75*x for x in t)]), tuple(25*x for x in a))
        value = dot(both, delta)
        assert value == 75*dot(both, t) + 100*dot(axis, m)
        total += value
    assert total == K(0)


def check(name, points, holes, expected):
    n = len(points)
    edges = set()
    for i, j in combinations(range(n), 2):
        v = sub(points[i], points[j])
        assert (K(24**2) - dot(v, v)).positive()
        if dot(v, v) == K(144):
            edges.add((i, j))
    faces = {f for f in combinations(range(n), 3)
             if set(combinations(f, 2)) <= edges}
    assert holes <= faces and sorted(i for f in holes for i in f) == list(range(n))
    assert len(faces) == 2*n-4 and len(edges) == 3*n-6
    kept = faces - holes
    assert set(e for f in kept for e in combinations(f, 2)) == edges
    assert rank_mod(points, edges) == len(edges)

    # Rooted trees for the based walks in section 3.
    tree = {'prism': [(0, 1), (0, 2), (0, 3), (0, 6), (0, 8), (1, 4),
                      (1, 7), (2, 5)],
            'site': [(0, 2), (0, 4), (0, 6), (0, 8), (0, 9), (4, 1),
                     (1, 3), (1, 10), (1, 11), (2, 5), (2, 7)]}
    if name in tree:
        depth = {0: 0}
        for i, j in tree[name]:
            assert i in depth and j not in depth and tuple(sorted((i, j))) in edges
            depth[j] = depth[i]+1
        assert len(depth) == n
        assert max(depth.values()) == (3 if name == 'site' else 2)
        assert len(edges)-len(tree[name]) == (19 if name == 'site' else 13)

    directed = Counter()
    normals, moments, centers = [], [], []
    for i, j, k in sorted(faces):
        a, b, c = points[i], points[j], points[k]
        normal = cross(sub(b, a), sub(c, a))
        if not dot(normal, a).positive():
            normal = tuple(-x for x in normal)
            j, k = k, j
        assert dot(normal, a).positive()
        assert dot(normal, normal) == K(15552)
        # The comparison radius uses a strict triple-product margin
        # of 1/10 in unit coordinates. 173 > 12^3/10.
        assert all((dot(normal, sub(a, v))-173).positive()
                   for l, v in enumerate(points) if l not in (i, j, k))
        directed.update([(i, j), (j, k), (k, i)])
        if tuple(sorted((i, j, k))) in kept:
            normals.append(normal)
            centers.append(vsum([a, b, c]))
            moments.append(cross(centers[-1], normal))
    assert directed == Counter(e for ij in edges for e in (ij, ij[::-1]))
    zero = vec(0, 0, 0)
    assert vsum(normals) == zero
    if name == 'prism':
        # Uniform weights leave a twist. Keep only the side faces with
        # a horizontal edge (one at the top and one at the bottom per cap).
        assert vsum(moments) == vec(0, 0, 1296*root(6))
        print('prism uniform: scaled axial moment 1296 sqrt(6)')
        support = [i for i, (a, b, c) in enumerate(sorted(kept))
                   if c >= 6 and a//3 == b//3]
        assert len(support) == 6
        centers = [centers[i] for i in support]
        normals = [normals[i] for i in support]
        moments = [moments[i] for i in support]
    assert vsum(normals) == vsum(moments) == zero
    assert any(dot(cross(a, b), c) != K(0)
               for a, b, c in combinations(normals, 3))
    check_motion(normals, moments, centers)
    active = sum(x != zero for x in moments)
    # K_{2,2,2} on six distinct vertices requires at least four neighbours
    # within the six at each vertex, also sufficient (complement a matching).
    belts = [u for u in combinations(range(n), 6)
             if all(sum(tuple(sorted((i, j))) in edges for j in u) >= 4 for i in u)]
    assert (len(kept), active, len(belts)) == expected
    print(name, 'V/E/F', n, len(edges), len(kept), 'rank', len(edges),
          'nonzero moments', active, 'octahedral subgraphs', len(belts))
    print('  punctures', sorted(holes), 'force = moment = 0')


def main():
    octa = [vec(*(6*root(2)*s*int(i == k) for k in range(3)))
            for s in (1, -1) for i in range(3)]
    check('belt', octa, {(0, 1, 2), (3, 4, 5)}, (6, 0, 1))

    ico = []
    for i in range(3):
        for a, b in product((-1, 1), repeat=2):
            v = vec(0, 6*a, 3*b*(1+root(5)))
            ico.append(v[i:]+v[:i])
    holes = {tuple(i for i, v in enumerate(ico) if dot(v, t) == 9+3*root(5))
             for t in product((-1, 1), repeat=3) if prod(t) == 1}
    check('site', ico, holes, (16, 0, 0))

    half = [(2*root(3), K(0)), (-root(3), K(3)), (-root(3), K(-3))]
    prism = [vec(2*x, 2*y, z) for z in (-6, 6) for x, y in half]
    for i in range(3):
        # Midpoint of side i,i+1 is -base[i+2]/2.
        x, y = half[(i+2) % 3]
        f = -(1+root(6))
        prism.append(vec(f*x, f*y, 0))
    check('prism', prism, {(i, i+3, i+6) for i in range(3)}, (11, 6, 0))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    main()
