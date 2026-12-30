"""Coverage and fixed-geometry exclusions in the fifth band of long_straight."""

import json
from collections import Counter
from itertools import combinations
from long_straight import (
    O,
    P,
    D,
    here,
    move,
    tower,
    canonical,
    shifted,
    clearance,
    close,
)
from long_relay_pair import dets, strict
from check import Q, rat, choose, norm2, sub

rows, faces, level, rim = tower(5)
_, core, _, centers = tower(4)
private = {
    v: [i for i in rim if rows[i][0] == (v, 0) and len(rows[i]) == 3] for v in centers
}
# One last private vertex per center, always determined by three distances.
terminal = {x: v for v, (x,) in private.items()}
assert len(terminal) == 34 and len(rows) == 144
assert set(range(89, 144)).issubset(rim)


def read():
    return json.loads((here / "long_straight_rim.json").read_text())


def positive(q, *, partial=False):
    pts = [O, P, D]
    for i, (row, x) in enumerate(zip(rows[3:], q, strict=True), 3):
        if x is None:
            assert i in terminal or (partial and i >= 55)
            pts.append(None)
            continue
        pts.append(choose([move(pts[t], m) for t, m in row], x, 10**9))
        assert pts[-1][1].lo > 0
    return pts


def triangle(pts, f):
    return [move(pts[t], m) for t, m in f]


def present(pts):
    return [g for g in faces if all(pts[t] is not None for t, m in g)]


def geometry(pts):
    block = present(pts)
    assert block[:75] == core
    for g in block:
        ps = triangle(pts, g)
        for i, p in enumerate(ps):
            close(norm2(sub(p, ps[i - 1])) - rat(1))
    clearance(pts, block, move, rat(1), 10**6)
    return block


def verify(pts):
    block = geometry(pts)
    assert block[75:109] == faces[75:109]
    miss = {terminal[t] for t, p in enumerate(pts) if p is None}
    counts = Counter(t for f in block for t, m in f)
    assert len(block) == 198 - 2 * len(miss)
    for v in centers:
        assert counts[v] == (5 if v in miss else 7)
    return miss


def exclude(pts, cuts):
    assert {int(x) for x in cuts} == {i for i, p in enumerate(pts) if p is None}
    tested = Counter()
    for label, tests in cuts.items():
        t = int(label)
        o, u, v = triangle(pts, rows[t])
        if not tests:
            assert norm2(sub(u, v)).lo > 3 * Q
            tested["chord"] += 1
            continue
        for sign, (m, j, h, code) in zip((-1, 1), tests, strict=True):
            x = choose([o, u, v], sign, 1)
            assert 0 <= j < len(faces) and abs(m) <= 4 and h in (0, 1) and 0 <= code < 6
            old = triangle(pts, shifted(faces[j], m))
            new = [[o, u, x], [o, x, v]][h]
            assert strict(dets(old, new, code))
            tested["pierced"] += 1
    return tested


def reverse():
    # Under axial reversal, (t,i) goes to (u,k-i) for rev[t]=(u,k).
    rev = {0: (0, 0), 1: (1, 1), 2: (2, 0)}
    for r in range(1, 5):
        _, _, _, order = tower(r)
        apex = [
            i
            for i, row in enumerate(rows)
            if level[i] == r + 1 and level[row[0][0]] == level[row[1][0]]
        ]
        assert len(apex) == len(order)
        for i, t in enumerate(order):
            u, k = rev[t]
            j = order.index(u)
            assert rows[apex[i]] == [
                (t, 0),
                (order[(i + 1) % len(order)], int(i == len(order) - 1)),
            ]
            rev[apex[i]] = (apex[j - 1], k - int(j == 0))

            def inside(x):
                return [
                    s
                    for s, row in enumerate(rows)
                    if row and row[0] == (x, 0) and s not in apex and level[s] == r + 1
                ]

            for x, y in zip(inside(t), reversed(inside(u)), strict=True):
                rev[x] = (y, k)
    assert all(rev[u] == (t, k) for t, (u, k) in rev.items())
    mirror = [canonical([(rev[t][0], rev[t][1] - i) for t, i in f]) for f in faces]
    assert set(mirror) == set(map(canonical, faces))
    return {v: rev[v][0] for v in centers}


def joint(d):
    q = d["choices"][:52] + [None] * 89
    assert set(map(int, d["joint"])) == {58, 59, 60, 96, 97, 98}
    for t, z in d["joint"].items():
        q[int(t) - 3] = z
    return positive(q, partial=True)


def compare_joint(d, pts):
    other = joint(d)
    block = geometry(other)
    counts = Counter(t for f in block for t, m in f)
    assert len(block) == 83 and counts[37] == counts[22] == 7
    for i, j in [((37, 22, 59), (27, 46, 73)), ((37, 58, 96), (45, 27, 72))]:
        f = tuple((t, 0) for t in i)
        g = tuple((t, 0) for t in j)
        assert f in block and g in present(pts)
        assert strict(dets(triangle(pts, shifted(g, -1)), triangle(other, f), 2))
    print("both gaps close together with fifth band removed")


def stop(pts, v, eps=0, tip=0):
    # Labels in the tables are lifts. Encode each as a distinct old vertex
    # for the one-star checker, with center 0 and fresh vertices from 500 on.
    from long_free import verify as verify_fan
    from check import I

    certificate = json.loads((here / "long_straight_stop.json").read_text())[str(v)]
    sides, table, tree = certificate
    retained = set()
    coords = {}
    allowed = {shifted(g, m) for g in present(pts) for m in (-1, 0)}
    extras = set()

    def encode(label):
        t, m = label
        assert m in (-1, 0) and 0 <= t < 144
        z = 0 if (t, m) == (v, 0) else 144 * (m + 2) + t
        e = eps if t != 73 else tip
        coords[z] = tuple(I(x.lo - e, x.hi + e) for x in move(pts[t], m))
        return z, 0

    for record, stream in sides:
        record[0] = encode(record[0])
    for group in [sides[0][0][1], sides[1][0][1], table]:
        for row in group:
            g = tuple(map(tuple, row[0]))
            assert g in allowed
            if any(t >= 55 for t, m in g):
                extras.add(g)
            row[0] = tuple(map(encode, g))
            retained.add(row[0])
    if v == 22:
        assert extras == {((27, -1), (46, -1), (73, -1))}
        assert len(retained) == 21
    else:
        assert v == 37 and len(extras) == 10 and len(retained) == 28
        assert {t for g in extras for t, m in g if t >= 55} == {72, 73, 119, 120, 121}

    def point(x):
        assert x[1] == 0
        return coords[x[0]]

    def old(f):
        z = tuple(map(tuple, f))
        assert z in retained
        return z

    C = (0, 0)
    j = centers.index(v)
    edges = {
        500: [encode((centers[j - 1], 0)), C],
        501: [C, encode((centers[j + 1], 0))],
    }
    new = [(p, (t, 0), q) for t, (p, q) in edges.items()]
    priv = [502] if v == 22 else [502, 503]
    path = [500, *priv, 501]
    new.extend((C, (p, 0), (q, 0)) for p, q in zip(path, path[1:]))
    assert {tuple(map(encode, g)) for g in core if (v, 0) in g} <= retained
    return verify_fan(
        0,
        point,
        certificate,
        fans={0: [500, 501, *priv]},
        rows=edges,
        faces=new,
        base_faces=list(retained),
        old=old,
    )


def fraction(gap):
    # On each rail take this side's fit facing outward.
    from collections import defaultdict
    from long_straight import topology

    n = len(rows)
    block = faces + [tuple((t + n, m) for t, m in g) for g in faces]
    block.extend([((0, 0), (n, 0), (n, 1)), ((0, 0), (n, 1), (0, 1))])
    topology(block, level + level, n, 5)
    inc = defaultdict(set)
    for g in block:
        for t, m in g:
            inc[t].add(shifted(g, -m))
    disk = {(0, 0)}
    for _ in range(4):
        disk |= {z for t, m in disk for g in inc[t] for z in shifted(g, m)}
    full = {shifted(g, m) for t, m in disk for g in inc[t]}
    # In a complete radius-five disk each face touches the inner four.
    assert len(disk) == 232 and len(full) == 847
    available = {g for g in full if not any(terminal.get(t % n) in gap for t, m in g)}
    count = Counter(z for f in available for z in f)
    edges = {tuple(sorted((p, q))) for g in available for p, q in combinations(g, 2)}
    assert sorted((t, m) for t, m in disk if count[t, m] != 7) == [(38, 0), (38, 1)]
    assert (len(count), len(edges), len(available)) == (615, 1457, 843)
    print("partial disks V E F", len(count), len(edges), len(available))


def run():
    perm = reverse()
    gaps = []
    tests = Counter()
    a, b, third = read()
    for d, expected in [(a, {22, 37}), (b, {25, 29, 31, 39, 40, 41}), (third, {38})]:
        pts = positive(d["choices"])
        gap = verify(pts)
        assert gap == expected
        print(d["fit"], "closed", 34 - len(gap), "open", sorted(gap))
        tests.update(exclude(pts, d["cuts"]))
        if d is third:
            fraction(gap)
        if d is a:
            compare_joint(d, pts)
            for v, n, left, right, splits in [(22, 5, 19, 4, 4), (37, 6, 37, 19, 242)]:
                radius = Q // 10**n
                l, r, c = stop(pts, v, radius, radius)
                assert (l, r, c["split"]) == (left, right, splits)
                print(
                    "free exclusion",
                    v,
                    "radius",
                    10 ** (-n),
                    "leaves",
                    l * r + c["split"],
                    dict(c),
                )
        gaps.extend([gap, {perm[t] for t in gap}])
    assert all(not v & w for v, w in combinations(gaps, 2))
    assert tests == {"chord": 1, "pierced": 16}
    print("fixed", dict(tests), "omissions", list(map(sorted, gaps)))
    # With 2, 4 or 6 disjoint omission sets, one avoids any
    # prescribed subset of at most 1, 3 or 5 centers, respectively.
    for size in [33, 32, 28]:
        options = [g for g in gaps if 34 - len(g) >= size]
        k = len(options) - 1
        print("targets", k, "guaranteed simultaneous stars", size)
        assert {33: 1, 32: 3, 28: 5}[size] == k
    # Exactly the transversals hit all six at size six.
    from math import prod

    assert prod(map(len, gaps)) == 144


if __name__ == "__main__":
    run()
