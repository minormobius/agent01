"""Rebuild both FCC quotients, use dual rays, and work in Z[sqrt(2),sqrt(5)] for the tunnel."""

import hashlib
import json
import sys
from collections import defaultdict
from dataclasses import dataclass
from itertools import combinations, product, permutations
from math import gcd, isqrt
from pathlib import Path

if not __debug__:
    raise RuntimeError("run without -O")


def sub(a, b):
    return tuple(u - v for u, v in zip(a, b))


def add(a, b):
    return tuple(u + v for u, v in zip(a, b))


def scale(n, a):
    return tuple(x * n for x in a)


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def cross(a, b):
    return tuple(a[j - 2] * b[j - 1] - a[j - 1] * b[j - 2] for j in range(3))


def det(a, b, c):
    return dot(a, cross(b, c))


def cyclic(t):
    return zip(t, t[1:] + t[:1])


def arc(x, y):
    return tuple((k + 2) % 4 - 2 for k in sub(y, x))


def wrap(x):
    return tuple(v % 4 for v in x)


def fcc(data, which, first, second, stresses):
    # Orient *all* triangles from a single ordered seed. No local sign choices.
    pts = list(map(tuple, data["pts"]))
    assert len(set(pts)) == 32 and all(wrap(x) == x and sum(x) % 2 == 0 for x in pts)
    tris = [tuple(pts[i] for i in t) for t in data["sols"][which]["tris"]]
    across = defaultdict(list)
    for t in tris:
        for a, b, c in permutations(t):
            across[a, b].append(c)
            assert dot(arc(a, b), arc(a, b)) == 2
            assert add(arc(a, b), arc(b, c)) == arc(a, c)
    assert len(across) == 168 and all(len(set(v)) == len(v) == 2 for v in across.values())
    origin = (1, 2, 1)
    U, V = wrap(add(origin, first)), wrap(add(origin, second))
    assert V in across[origin, U]
    stack = [(origin, U, V)]
    oriented, links = {}, defaultdict(dict)
    while stack:
        t = stack.pop()
        key = tuple(sorted(t))
        if key in oriented:
            assert links[t[0]][t[1]] == t[2]
            continue
        oriented[key] = t
        for j in range(3):
            a, b, c = t[j], t[j - 2], t[j - 1]
            assert b not in links[a]
            links[a][b] = c
            (d,) = set(across[a, b]) - {c}
            stack.append((b, a, d))
    assert len(oriented) == len(tris) == 56 and len(links) == 24
    normals, axes = {}, {}
    for a, link in sorted(links.items()):
        u = min(link)
        walk = [u]
        for _ in range(7):
            walk.append(link[walk[-1]])
        assert walk[-1] == u and len(set(walk)) == len(link) == 7
        ray = [arc(a, x) for x in walk[:-1]]
        N = [cross(v, w) for v, w in cyclic(ray)]
        assert all(dot(n, n) == 3 for n in N)
        choices = [m for m in product((-1, 0, 1), repeat=3) if min(dot(n, m) for n in N) > 0]
        m = min(choices, key=lambda x: dot(x, x))
        # Check winding using an integer planar frame oriented by m.
        t = next(cross(m, b) for b in ((1, 0, 0), (0, 1, 0)) if any(cross(m, b)))
        plane = [(dot(v, t), dot(v, cross(m, t))) for v in ray]
        assert all(x * w > y * z for (x, y), (z, w) in cyclic(plane))
        assert sum(y <= 0 < w for (x, y), (z, w) in cyclic(plane)) == 1
        axes[a] = m
        normals[a] = sorted(set(N))
    if which == 1:
        path = [(0, 0, 0), (0, 1, 1), (0, 0, 2), (0, -1, 3), (0, 0, 4)]
        for p, q in zip(path, path[1:]):
            assert wrap(q) in links[wrap(p)] and arc(p, q) == sub(q, p)
    sites = [origin]
    u = U
    for _ in range(7):
        sites.append(add(origin, arc(origin, u)))
        u = links[origin][u]
    forces = defaultdict(lambda: (0, 0, 0))
    for i, j, w in stresses:
        a, b = sites[i], sites[j]
        assert wrap(b) in links[wrap(a)] and sub(b, a) == arc(a, b)
        forces[i] = add(forces[i], scale(w, sub(b, a)))
        forces[j] = add(forces[j], scale(-w, sub(b, a)))
    # The dual is pointed and full dimensional. Its rays arise at two active planes.
    checks = []
    for i, f in sorted(forces.items()):
        N = normals[wrap(sites[i])]
        assert any(det(*t) for t in combinations(N, 3))
        rays = set()
        for a, b in permutations(N, 2):
            v = cross(a, b)
            if any(v) and all(dot(v, n) >= 0 for n in N):
                rays.add(tuple(x // gcd(*v) for x in v))
        values = [dot(v, f) for v in sorted(rays)]
        assert min(values) > 0
        checks.append(dict(i=i, force=f, normals=N, rays=sorted(rays), products=values))
    return dict(
        v_e_f=[len(links), len(across) // 2, len(oriented)],
        sites=sites,
        axes=[[k, axes[k]] for k in sorted(axes)],
        unit_margin_squared_lower="1/9",
        winds_once=len(axes),
        selected=checks,
    )


# The following four coefficients multiply 1, sqrt(2), sqrt(5), sqrt(10).


def sgn(k):
    return (k > 0) - (k < 0)


def sign2(a, b):
    if not a or not b or sgn(a) == sgn(b):
        return sgn(a) or sgn(b)
    return sgn(a) * sgn(a * a - 2 * b * b)


def as_z(x):
    return x if isinstance(x, Z) else Z(x)


@dataclass(frozen=True)
class Z:
    a: int
    b: int = 0
    c: int = 0
    d: int = 0

    def coeff(self):
        return (self.a, self.b, self.c, self.d)

    def __add__(self, z):
        return Z(*(x + y for x, y in zip(self.coeff(), as_z(z).coeff())))

    __radd__ = __add__

    def __neg__(self):
        return Z(*(-x for x in self.coeff()))

    def __sub__(self, z):
        return self + (-z)

    def __mul__(self, z):
        c = [0] * 4
        for i, x in enumerate(self.coeff()):
            for j, y in enumerate(as_z(z).coeff()):
                c[i ^ j] += x * y * (1, 2, 5, 10)[i & j]
        return Z(*c)

    __rmul__ = __mul__

    def sign(self):
        a, b, c, d = self.coeff()
        p, q = sign2(a, b), sign2(c, d)
        if not p or not q or p == q:
            return p or q
        return p * sign2(a * a + 2 * b * b - 5 * (c * c + 2 * d * d), 2 * a * b - 10 * c * d)


def tunnel():
    # Write the exact coordinates times 6, so no field division is needed.
    g, h = Z(3, 0, 3), Z(3, 2, 1)
    V = []
    for a, b in product((-1, 1), repeat=2):
        t = (Z(0), Z(6 * a), g * b)
        V.extend((t, t[1:] + t[:1], t[2:] + t[:2]))
    assert len(set(V)) == 12
    A, B, C = V[-3:]
    center = (h, h, h)
    K, F, G = [sub(scale(2, center), v) for v in (A, B, C)]

    def equilateral(verts):
        edges = {
            frozenset((a, b))
            for a, b in combinations(verts, 2)
            if dot(sub(b, a), sub(b, a)) == Z(144)
        }
        return [f for f in combinations(verts, 3) if all(frozenset(p) in edges for p in cyclic(f))]

    ico, octa = equilateral(V), equilateral([A, B, C, K, F, G])
    assert len(ico) == 20 and len(octa) == 8
    s = sum(A)
    mouths = [
        f
        for f in ico
        if tuple(sum(x) for x in zip(*f)) in [(s, s, s), (s, -s, -s), (-s, s, -s), (-s, -s, s)]
    ]
    assert len(mouths) == 4 and len(set(sum(mouths, ()))) == 12 and (A, B, C) in mouths
    assert all((s - sum(x)).sign() == 1 for x in V if x not in (A, B, C))
    assert all((sum(x) - s).sign() == 1 for x in (K, F, G))
    side = [t for t in octa if set(t) not in ({A, B, C}, {K, F, G})]
    faces = [t for t in ico if t not in mouths] + side
    # Reconstruct cycles from *all* incident equilateral triples after the cuts.
    U = (Z(-6), g, Z(0))
    X, Y = (-g, Z(0), Z(6)), (Z(0), Z(-6), g)
    W, J = (g, Z(0), Z(-6)), (Z(0), Z(6), -g)

    def link(v, first, second):
        adj = defaultdict(set)
        for t in faces:
            if v in t:
                a, b = [x for x in t if x != v]
                adj[a].add(b)
                adj[b].add(a)
        assert len(adj) == 7 and all(len(neighbors) == 2 for neighbors in adj.values())
        ring = [first, second]
        for _ in range(6):
            (z,) = adj[ring[-1]] - {ring[-2]}
            ring.append(z)
        assert ring[0] == ring[-1] and set(ring) == set(adj)
        return ring[:-1]

    rA, rB = link(A, B, U), link(B, U, A)
    assert rA == [B, U, X, Y, C, F, G] and rB == [U, A, G, K, C, W, J]
    S = 10**12
    phi = (S + isqrt(5 * S * S)) // 2
    h0 = (S + phi + isqrt(2 * S * S)) // 3

    # Construct the integer points independently from their exact coefficients.
    def snapped(p):
        if p in (K, F, G):
            return sub((2 * h0,) * 3, snapped(sub(scale(2, center), p)))
        return tuple({g: phi, -g: -phi, Z(0): 0, Z(6): S, Z(-6): -S}[x] for x in p)

    def inside(value, bound):
        return (value + bound).sign() > 0 and (-value + bound).sign() > 0

    for p in V + [K, F, G]:
        assert all(inside(z, 30) for z in sub(scale(S, p), scale(6, snapped(p))))

    def cramer(x, y, ring, pick):
        d = [sub(p, x) for p in ring]
        n = [cross(d[j], d[(j + 1) % 7]) for j in pick]
        return [det(*n)] + [
            det(*[sub(x, y) if j == k else v for j, v in enumerate(n)]) for k in range(3)
        ]

    out = {}
    for tag, x, y, ring, pick, sign in [
        ("A", A, B, rA, [0, 1, 4], 1),
        ("B", B, A, rB, [0, 1, 3], -1),
    ]:
        for p in ring:
            assert all(inside(z, 18) for z in sub(p, x))
            assert max(map(abs, sub(snapped(p), snapped(x)))) < 3 * S
        exact = cramer(x, y, ring, pick)
        approx = cramer(snapped(x), snapped(y), list(map(snapped, ring)), pick)
        E = [6 * 3 * 120 * S * (18 * S * S) ** 2] + [
            6 * (2 * 120 * S * 18 * S * S * 3 * S + 10 * (18 * S * S) ** 2)
        ] * 3
        assert all(t.sign() == sign for t in exact)
        assert all(sign * a > e for a, e in zip(approx, E))
        for v, z, k, e in zip(exact, approx, [6, 5, 5, 5], E):
            assert inside(v * S**k - z * 6**k, e * 6**k)
        out[tag] = dict(
            pick=pick,
            signs=[v.sign() for v in exact],
            coefficients_times_6_to_degree=[v.coeff() for v in exact],
            snapped=approx,
            error_bound=E,
            abs_over_bound_floor=[abs(z) // e for z, e in zip(approx, E)],
        )
    return out


if __name__ == "__main__":
    raw = (Path(sys.argv[1]) / "fcc444_all.json").read_bytes()
    assert (
        hashlib.sha256(raw).hexdigest()
        == "f3e0e9daff36ecde75fab84a25ddacf999506eea1fb8a2746ec2573232229728"
    )
    table = json.loads(raw)
    f0 = fcc(table, 0, (-1, 1, 0), (-1, 0, -1), [(0, 1, -20), (0, 2, 8), (0, 4, -12), (1, 2, 12)])
    f1 = fcc(
        table,
        1,
        (-1, 0, 1),
        (-1, -1, 0),
        [(0, 2, 88), (0, 3, -12), (0, 4, -16), (0, 5, 50), (2, 3, 8), (3, 4, 8), (4, 5, -27)],
    )
    print(json.dumps(dict(fcc0=f0, fcc1=f1, tunnel=tunnel()), indent=2))
