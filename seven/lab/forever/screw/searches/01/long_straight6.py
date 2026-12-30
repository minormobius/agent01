"""Individual edge and fan decisions for the fixed, doubled long_straight5 strip."""

from collections import Counter
from functools import lru_cache
import json
from long_straight import here, move, tower, shifted, canonical, realize, close
from check import Q, choose, norm2, sub, dot, cross, rat
from long_cubic import triangle, compare
from long_edge import locate
from long_free import verify
from long_28 import edge_arcs

p, original, _, n = realize(json.loads((here / "long_straight5.json").read_text()))
rows, faces, level, rim = tower(6)
_, core, _, order = tower(5)
assert n == 144 and len(rows) == 377 and len(faces) == 520 and len(order) == 89
apices = list(range(n, n + len(order)))
fans = {
    v: [apices[j - 1], apices[j]]
    + [t for t in rim if t > apices[-1] and rows[t][0] == (v, 0)]
    for j, v in enumerate(order)
}
allowed = {canonical(g) for g in core}
for j, v in enumerate(order):
    assert rows[apices[j]] == [
        (v, 0),
        (order[(j + 1) % len(order)], int(j == len(order) - 1)),
    ]
    assert len(fans[v]) == 6 - sum(t == v for f in core for t, m in f)


def old(f):
    g = tuple(map(tuple, f))
    assert canonical(g) in allowed
    return g


def star(v, cert, e):
    pt = locate(p, move, e)
    # In these negative cases neither boundary edge crosses the period seam.
    assert v != order[0]
    fs = [(a, (i, 0), b) for i in fans[v][:2] for a, b in [rows[i]]]
    path = fans[v][:1] + fans[v][2:] + fans[v][1:2]
    fs += [((v, 0), (t, 0), (w, 0)) for t, w in zip(path, path[1:])]
    assert set(map(canonical, fs)) <= set(map(canonical, faces))
    return verify(v, pt, cert, fans=fans, rows=rows, faces=fs, old=old, base_faces=core)


def arcs_for(t, record, pt):
    counts = Counter()
    a, b = rows[t]
    arcs = edge_arcs(
        pt,
        t,
        record,
        pt(a),
        counts,
        rows=rows,
        faces=[(a, (t, 0), b)],
        base_faces=core,
        old=old,
    )
    return arcs, counts


# Reserve 144..376 for one new side. Move the far rail's labels up.
bump = len(rows) - n
base = p[:n] + [None] * bump + p[n:]
block = [tuple((t if t < n else t + bump, m) for t, m in g) for g in original]
assert block[: len(core)] == core


def lifted(pts, f, m):
    g = shifted(f, m)
    return triangle(g, [move(pts[t], z) for t, z in g])


def box(tri):
    x, y, z = zip(*tri.values())
    return (min(x) - 1, max(x) + 1, min(y) - 1, max(y) + 1, min(z) - 1, max(z) + 1, tri)


@lru_cache(None)
def old_boxes(m):
    return [box(lifted(base, f, m)) for f in block]


def fresh(q, *, positive=False):
    pts = base[:]
    keys = set(map(int, q))
    assert keys <= set(rim)
    for t in sorted(keys):
        parents = [move(pts[u], m) for u, m in rows[t]]
        pts[t] = choose(parents, q[str(t)], 10**12)
        if positive:
            assert pts[t][1].lo > 0
        for x in parents:
            close(norm2(sub(x, pts[t])) - rat(1))
    more = [f for f in faces[len(core) :] if all(pts[t] for t, m in f)]
    assert keys == {t for g in more for t, m in g if t >= n}
    # The previous strip is already checked. Test every pair with a new face.
    zs = [move(pts[t], m)[2] for f in block + more for t, m in f]
    span = (max(z.hi for z in zs) - min(z.lo for z in zs)) // Q
    assert span <= 8

    def check(a, candidates):
        l, r, b, u, t, w, g = a
        for L, R, B, U, T, W, f in candidates:
            if l > R or L > r or b > U or B > u or t > W or T > w:
                continue
            compare(g, f, 0)

    origin = [box(lifted(pts, g, 0)) for g in more]
    for m in range(-span, span + 1):
        before = old_boxes(m)
        if m >= 0:
            nexts = origin if not m else [box(lifted(pts, g, m)) for g in more]
        for j, a in enumerate(origin):
            check(a, before)
            if m >= 0:
                check(a, nexts if m else nexts[:j])
    stars = {v for v in order if set(fans[v]) <= keys}
    counts = Counter(t for f in core + more for t, m in f)
    assert stars == {v for v in order if counts[v] == 7}
    return keys & set(apices), stars


def corner(certs, e):
    pt = locate(p, move, e)
    a, b, z = [sub(pt((t, 0)), pt((141, 0))) for t in (86, 142, 54)]

    def det(u, v, w):
        return dot(u, cross(v, w))

    assert det(a, b, z).hi < 0
    assert fans[141][:2] == [227, 228]
    assert rows[227] == [(86, 0), (141, 0)] and rows[228] == [(141, 0), (142, 0)]
    sides = certs["141"][0]
    result = Counter()
    for i in range(2):
        record = sides[i][0]
        assert record[0] == [54, 0]
        arcs, counts = arcs_for(227 + i, record, pt)
        result.update(counts)
        assert len(arcs) == 1
        for h, w in arcs[0]:
            assert w > 0
            # Unnormalized a,b,z coordinates with common positive scale.
            u = -det(h, b, z)
            v = -det(a, h, z)
            t = -det(a, b, h)
            if i == 0:
                assert u.hi < 0 and v.lo > 0 and (v + t).lo > 0
            else:
                assert u.lo > 0 and (v + t).hi < 0
    return result


def support(v, cert, *, lifts=False):
    # Include all vertices consulted by the proof we actually need.
    sides, table, _ = cert
    groups = []
    for j in ([1] if v in (119, 126) else [0, 1]):
        (top, tests, *_), _ = sides[j]
        groups.extend(old(f) for f, code in tests)
        g = (*rows[fans[v][j]], tuple(top))
        assert canonical(g) in allowed
        groups.append(g)
    if v not in (119, 126, 141):
        groups.extend(old(f) for f, code in table)
        groups.extend(g for g in core if (v, 0) in g)
    if lifts:
        return {z for g in groups for z in g}
    return {t for g in groups for t, m in g}


def hitting(certs):
    family = {int(v): support(int(v), c) for v, c in certs.items()}
    three = [family[v] for v in (119, 126, 141)]
    assert list(map(len, three)) == [16, 16, 19]
    assert len(set.union(*three)) == 51
    for first in (0, 55):
        keys = sorted(set.union(*family.values()) & set(range(first, 144)))
        coverage = {
            t: sum(1 << j for j, f in enumerate(family.values()) if t in f)
            for t in keys
        }

        @lru_cache(None)
        def minimum(remaining):
            if not remaining:
                return ()
            bit = remaining & -remaining
            return min(
                (
                    (t,) + minimum(remaining & ~mask)
                    for t, mask in coverage.items()
                    if mask & bit
                ),
                key=len,
            )

        answer = minimum((1 << len(family)) - 1)
        assert all(set(answer) & group for group in family.values())
        assert len(answer) == (4 if first == 0 else 6)
        print("support minimum", first, len(answer), answer)


def run():
    certs = json.loads((here / "long_straight6_cuts.json").read_text())
    fits = json.loads((here / "long_straight6_fits.json").read_text())
    hitting(certs)
    tips = set()
    full = set()
    for name, q in fits.items():
        together = name.startswith("omit")
        es, vs = fresh(q, positive=together)
        tips.update(es)
        full.update(vs)
        if together:
            assert set(apices) - es == {192, 203, int(name[4:])}
            print(name, "simultaneous", len(es), "edges", len(vs), "stars")
        else:
            assert vs == {int(name)}
    assert set(apices) - tips == {192, 203}
    for v, t in [(119, 192), (126, 203)]:
        assert fans[v][1] == t
        arcs, counts = arcs_for(t, certs[str(v)][0][1][0], locate(p, move, Q // 10000))
        assert not arcs
        print("impossible edge", t, counts)
    print("incompatible 227 and 228", corner(certs, Q // 10**6))
    blocked = set(map(int, certs))
    assert len(full) == 56 and len(blocked) == 33
    assert full.isdisjoint(blocked) and full | blocked == set(order)
    print("full individually", sorted(full))
    totals = Counter()
    for v in sorted(blocked):
        l, r, counts = star(v, certs[str(v)], Q // 10**7)
        totals.update(counts)
        totals["products"] += l * r
        print(v, l, r, counts["split"])
    print("blocked", len(blocked), dict(totals))
    print("terminal tests", totals["products"] + totals["split"])
    for d in [3, 4]:
        print(
            "fan size",
            d,
            "possible",
            sum(len(fans[v]) == d for v in full),
            "blocked",
            sum(len(fans[v]) == d for v in blocked),
        )


if __name__ == "__main__":
    run()
