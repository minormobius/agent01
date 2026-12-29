"""Rebuild the hexagon from unit distances and certify the local inequalities."""

from collections import Counter, defaultdict
from itertools import combinations, product
from math import isqrt, prod

if not __debug__:
    raise RuntimeError("Enable assertions")
R = 10**10
U, V = (isqrt(k * R * R) for k in (2, 5))
P = 12 * R


def sub(a, b):
    return tuple(x - y for x, y in zip(a, b, strict=True))


def dot(a, b):
    return sum(x * y for x, y in zip(a, b, strict=True))


def cross(a, b):
    x, y, z = a
    i, j, k = b
    return y * k - z * j, z * i - x * k, x * j - y * i


directions = [d for d in product((-1, 1), repeat=3) if prod(d) == 1]
origin = (0, 0, 0)


# The three vectors are the coefficients of 1, sqrt(2), sqrt(5) in 12p.
# Use the same Cartesian cycle for the offset and its fourfold displacement.
def site(c):
    sign = (-1) ** (c[0] % 2)
    assert all((-1) ** (x % 2) == sign for x in c)
    assert sum(c) % 4 == (0 if sign == 1 else 3)
    out = {}
    for t in directions:
        for j in range(3):

            def rot(z):
                return tuple(sign * t[i] * z[(i + j) % 3] for i in range(3))

            xyz = tuple(
                tuple(d * x + y for x, y in zip(c, z))
                for d, z in zip((6, 4, 2), (rot((-3, 0, 6)), origin, rot((-3, 0, 0))))
            )
            out[xyz] = rot((-4, 4, 1))
    assert len(out) == 12 and all(dot(n, n) == 33 for n in out.values())
    return out


def unit(p, q):
    a, b, c = (sub(x, y) for x, y in zip(p, q))
    return (dot(a, a) + 2 * dot(b, b) + 5 * dot(c, c), dot(a, b), dot(a, c), dot(b, c)) == (
        144,
        0,
        0,
        0,
    )


def approx(p):
    assert all(abs(b) + abs(c) <= 36 for b, c in zip(p[1], p[2]))
    return tuple(a * R + b * U + c * V for a, b, c in zip(*p))


def triangles(solid):
    edges = {frozenset(e) for e in combinations(solid, 2) if unit(*e)}
    assert len(edges) == {6: 12, 12: 30}[len(solid)]
    return {
        frozenset(t)
        for t in combinations(solid, 3)
        if all(frozenset(e) in edges for e in combinations(t, 2))
    }


def oriented(f, solid):
    a, b, c = sorted(f)
    u = sub(approx(b), approx(a))
    v = sub(approx(c), approx(a))
    n = cross(u, v)
    products = [dot(n, sub(approx(a), approx(w))) for w in solid - f]
    if max(products) < 0:
        b, c = c, b
        n = tuple(-x for x in n)
        products = [-x for x in products]
    assert min(products) * 10000 > 4901 * P**3
    return (a, b, c), n


def patch(c):
    base = site(c)
    neighbors = base.copy()
    tri = triangles(base)
    assert len(tri) == 20
    walls = {f: oriented(f, set(base)) for f in tri}
    side = {}
    mouths = set()
    for d in directions:
        neighbor = site(sub(c, tuple(-x if c[0] % 2 == 0 else x for x in d)))
        bonds = [(p, q) for p in base for q in neighbor if unit(p, q)]
        assert len(bonds) == 6
        a, b = map(frozenset, zip(*bonds))
        assert len(a) == len(b) == 3 and a in tri and mouths.isdisjoint(a)
        mouths.update(a)
        neighbors.update(neighbor)
        del walls[a]
        octa = a | b
        facets = triangles(octa)
        assert len(facets) == 8 and a in facets and b in facets
        for f in facets:
            data = oriented(f, octa)
            if f != a and f != b:
                side[f] = data
    assert mouths == base.keys() and len(walls) == 16 and len(side) == 24
    rotation = defaultdict(dict)
    for face, n in (walls | side).values():
        for i, p in enumerate(face):
            assert dot(n, neighbors[p]) * 10000 > 4901 * P**2 * 4
            if p in base:
                q, r = face[(i + 1) % 3], face[(i + 2) % 3]
                assert q not in rotation[p]
                rotation[p][q] = r
    for p in base:
        link = rotation[p]
        q = next(iter(link))
        seq = []
        for _ in range(7):
            seq.append(q)
            q = link[q]
        assert q == seq[0] and len(set(seq)) == len(link) == 7
        opposite = 0
        for r in seq:
            e = sub(approx(r), approx(p))
            a, b = dot(e, base[p]), dot(e, neighbors[r])
            assert min(abs(a), abs(b)) * 10000 > 2301 * P * 4
            opposite += a * b < 0
        assert opposite == 5
    return set(base), set(walls) | set(side)


def components(edges):
    left = set().union(*edges)
    count = 0
    while left:
        seen = {left.pop()}
        while any(len(seen & e) == 1 for e in edges):
            seen.update(*(e for e in edges if seen & e))
        left -= seen
        count += 1
    return count


def check():
    # Walk a hexagon, then take the entire induced patch on those vertices.
    path = [origin]
    for j in [3, 1, 0, 3, 1, 0]:
        sign = 1 if len(path) % 2 == 1 else -1
        path.append(sub(path[-1], tuple(-sign * x for x in directions[j])))
    assert path.pop() == origin and len(set(path)) == 6
    verts = set()
    faces = set()
    for c in path:
        v, t = patch(c)
        assert v.isdisjoint(verts)
        verts.update(v)
        faces.update(t)
    inside = {f for f in faces if f <= verts}
    counts = Counter(frozenset(e) for f in inside for e in combinations(f, 2))
    assert set(counts.values()) == {1, 2} and components(counts.keys()) == 1
    boundary = [e for e, k in counts.items() if k == 1]
    assert set(Counter(p for e in boundary for p in e).values()) == {2}
    circles = components(boundary)
    chi = len(verts) - len(counts) + len(inside)
    cut = {frozenset(e) for f in faces for e in combinations(f, 2) if len(set(e) & verts) == 1}
    assert (len(verts), len(counts), len(inside), chi, circles, len(cut)) == (
        72,
        216,
        132,
        -12,
        12,
        72,
    )
    assert 2236060 * len(verts) - 10**6 * len(cut) > 88 * 10**6
    print("6 sites, 72 oriented seven-cycles, 720 incident products > .49")
    print("312 support triangles, all remote solid corners at distance > 1/2")
    print("504 directed spokes, axial magnitudes > .23, 360 opposite")
    print(
        "K vertices, edges, faces, chi, boundary circles, cut",
        len(verts),
        len(counts),
        len(inside),
        chi,
        circles,
        len(cut),
    )
    assert 6**5 < 7**5 < 2**16
    print("M = 65536, both 6^5 and 7^5 below M")


if __name__ == "__main__":
    check()
