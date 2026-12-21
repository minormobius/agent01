"""Exact local tests for THREE.md. No numerical optimization required."""

import json
from itertools import combinations, pairwise
from math import isqrt
from pathlib import Path

from patch_exact import check, cross, dot, sub


def add(a, b):
    return tuple(x + y for x, y in zip(a, b))


def mul(a, k):
    return tuple(x * k for x in a)


def det(a, b, c):
    return dot(a, cross(b, c))


def minors(triple, target):
    """Denominator and three Cramer numerators."""
    a, b, c = triple
    return det(a, b, c), det(target, b, c), det(a, target, c), det(a, b, target)


def positive(d):
    return all(t * d[0] > 0 for t in d)


def check_base(faces, pts):
    """Check the quotient surface and the existence of strict transversals."""
    from itertools import product

    edges = {}
    links = {}
    for face in faces:
        for i, j, k in (face, face[1:] + face[:1], face[2:] + face[:2]):
            d = tuple((a + 2) % 4 - 2 for a in sub(pts[j], pts[i]))
            check(dot(d, d) == 2, "long edge")
            edges.setdefault(tuple(sorted((i, j))), []).append((face, i < j))
            links.setdefault(i, []).append((j, k))
    check((len(links), len(edges), len(faces)) == (24, 84, 56), "quotient count")
    check(all(len(pair) == 2 for pair in edges.values()), "open edge")
    sign = {tuple(faces[0]): 1}
    while True:
        old = len(sign)
        for (u, a), (v, b) in edges.values():
            u, v = tuple(u), tuple(v)
            if u in sign or v in sign:
                s = -1 if a == b else 1
                if u in sign:
                    sign.setdefault(v, s * sign[u])
                sign.setdefault(u, s * sign[v])
                check(sign[u] == s * sign[v], "orientation")
        if len(sign) == old:
            break
    check(len(sign) == 56, "disconnected")
    for i, pairs in links.items():
        check(len(pairs) == 7, "degree")
        start = pairs[0][0]
        seen = set()
        j = start
        normals = []
        while j not in seen:
            seen.add(j)
            pair = next(e for e in pairs if j in e)
            pairs.remove(pair)
            k = next(k for k in pair if k != j)

            def direction(v, i=i):
                return tuple((h + 2) % 4 - 2 for h in sub(pts[v], pts[i]))

            normals.append(cross(direction(j), direction(k)))
            j = k
        check(len(seen) == 7 and j == start, "bad star")
        check(
            any(
                all(dot(m, n) > 0 for n in normals)
                for m in product((-1, 0, 1), repeat=3)
            ),
            "no transverse direction",
        )


def fcc(which, offsets, edges):
    data = json.loads(Path(__file__).with_name("fcc444_all.json").read_text())
    faces = data["sols"][which]["tris"]
    pts = list(map(tuple, data["pts"]))
    check_base(faces, pts)
    origin = (1, 2, 1)

    def link(x, first, second=None):
        """At x modulo 4, lift the oriented link into displacement vectors."""
        i = pts.index(tuple(h % 4 for h in x))

        def lift(j):
            u = tuple((h + 2) % 4 - 2 for h in sub(pts[j], x))
            check(dot(u, u) == 2, "not a root")
            return u

        pairs = [tuple(lift(j) for j in t if j != i) for t in faces if i in t]
        check(len(pairs) == 7, "degree")
        cycle = [first]
        for _ in range(7):
            pair = next(
                p
                for p in pairs
                if cycle[-1] in p and (len(cycle) > 1 or second is None or second in p)
            )
            pairs.remove(pair)
            cycle.append(next(y for y in pair if y != cycle[-1]))
        check(len(set(cycle)) == 7 and cycle[-1] == cycle[0], "bad link")
        return cycle

    rim = link(origin, offsets[1], offsets[2])
    points = [origin] + [add(origin, d) for d in rim[:-1]]
    fans = {0: rim}
    for i in range(1, 8):
        fans[i] = link(
            points[i], sub(points[i % 7 + 1], points[i]), mul(rim[i - 1], -1)
        )
    for i in range(1, 8):
        check(fans[i][2] == sub(points[(i - 2) % 7 + 1], points[i]), "orientation")
    force = {}
    for i, j, w in edges:
        check(sub(points[j], points[i]) in fans[i], "not an edge")
        for a, b in [(i, j), (j, i)]:
            d = mul(sub(points[b], points[a]), w)
            force[a] = add(force.get(a, (0, 0, 0)), d)
    for i, f in sorted(force.items()):
        u = fans[i]
        normals = sorted({cross(a, b) for a, b in pairwise(u)})

        # A positive combination spanning R^3. Four distinct normals
        # can need four terms when f lies on a subdivision wall.
        def witness(f=f, normals=normals):
            for triple in combinations(normals, 3):
                for k in range(5):
                    extra = (0, 0, 0)
                    for n in normals:
                        if n not in triple:
                            extra = add(extra, mul(n, k))
                    if positive(minors(triple, sub(f, extra))):
                        return True
            return False

        check(witness(), (i, f, normals))
    print("FCC", which, "forces", force)


def tunnel():
    """Icosahedron with a face ABC replaced by an octahedral tunnel.
    Scale the edge to 2. Round coordinates down on a fine grid, then
    bound the errors of all four determinants explicitly."""
    S = 10**12
    phi = (S + isqrt(5 * S * S)) // 2
    a, b, c = (0, S, phi), (S, phi, 0), (phi, 0, S)
    h = (S + phi + isqrt(2 * S * S)) // 3
    f, g, k = [sub((2 * h,) * 3, p) for p in (b, c, a)]
    stars = [
        (a, b, [b, (-S, phi, 0), (-phi, 0, S), (0, -S, phi), c, f, g], (0, 1, 4)),
        (b, a, [(-S, phi, 0), a, g, k, c, (phi, 0, -S), (0, S, -phi)], (0, 1, 3)),
    ]
    # In scaled units the error per coordinate is < 5. Differences
    # have error < 10 and magnitude <= 3S (true and rounded).
    # Cross products have error <= 120S and magnitude <= 18S^2.
    # A determinant of three columns is a sum of six products.
    for x, y, ring, pick in stars:
        u = [sub(p, x) for p in ring]
        n = [cross(u[i], u[(i + 1) % 7]) for i in pick]
        d = minors(n, sub(x, y))
        check(positive(d), "force outside cone")
        check(abs(d[0]) > 6 * 3 * 120 * S * (18 * S**2) ** 2, "det uncertainty")
        check(
            min(map(abs, d[1:]))
            > 6 * (2 * 120 * S * 18 * S**2 * 3 * S + 10 * (18 * S**2) ** 2),
            "numerator uncertainty",
        )
        print("tunnel signs", [1 if z > 0 else -1 for z in d])


if __name__ == "__main__":
    fcc(
        1,
        [None, (-1, 0, 1), (-1, -1, 0)],
        [
            (0, 2, 88),
            (0, 3, -12),
            (0, 4, -16),
            (0, 5, 50),
            (2, 3, 8),
            (3, 4, 8),
            (4, 5, -27),
        ],
    )
    fcc(
        0,
        [None, (-1, 1, 0), (-1, 0, -1)],
        [(0, 1, -20), (0, 2, 8), (0, 4, -12), (1, 2, 12)],
    )
    tunnel()
