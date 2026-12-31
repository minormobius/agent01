"""The four free rays of 19 cannot close against a small fixed subpatch."""

from collections import Counter
from itertools import combinations

from long_straight_slit import family, LIMIT, I, Q, rat, sub
from long_straight_diamond import identify
from check import add, scale, dot, cross, norm2
from long_straight_diamond_bound import collision as pierces

# Local names 92 and 93 denote first and second free tips on either side.
BLOCKS = {
    (18, 0): [(4,32,19,18,92), (30,31,19,18,92), (2,3,19,18,92),
              (2,17,19,18,92), (19,92,4,18,32), (3,4,19,18,92)],
    (18, 1): [(2,17,19,92,93), (31,32,19,92,93), (92,93,2,16,17),
              (92,93,3,15,20), (2,7,19,92,93), (92,93,3,19,20)],
    (20, 0): [(4,32,19,20,92), (2,3,19,20,92), (19,92,3,4,18),
              (19,92,4,18,32), (2,17,19,20,92)],
    (20, 1): [(2,17,19,92,93), (92,93,2,16,17), (18,32,19,92,93),
              (2,7,19,92,93), (19,93,3,15,20)],
}
T = {18: (760, 806), 20: (686, 707)}
M = Q//1000
assert 1000*M == Q


def incidences(links):
    base = {t: row for t, row in links.items() if t in (7, 1, 0, 2, 3, 8, 6, 11, 4)}
    graph, ids = identify(base)
    assert set(ids) == set(range(33))
    rim = graph[ids[19]]
    assert set(rim) & set(ids.values()) == {ids[i] for i in (18, 3, 20)}
    i = rim.index(ids[3])
    assert {rim[i-1], rim[(i+1) % 7]} == {ids[18], ids[20]}
    faces = {frozenset((t, j, row[i-1])) for t, row in base.items()
             for i, j in enumerate(row)}
    for (e, stage), tests in BLOCKS.items():
        pool = faces | {frozenset((19, e, 92)), frozenset((19, 92, 93))}
        for i, j, a, b, c in tests:
            assert len({i, j, a, b, c}) == 5
            assert any({i, j} <= f for f in pool)
            assert frozenset((a, b, c)) in pool
    assert frozenset((4, 18, 32)) in faces


def orient(ids):
    n = sum(i > j for i, j in combinations(ids, 2))
    return tuple(sorted(ids)), (-1)**n


def terms(i, j, a, b, c):
    rows = ((a,b,c,i), (a,b,j,c), (i,j,a,b), (i,j,b,c), (i,j,c,a))
    return [orient(row) for row in rows]


def collision(tests, signs):
    # A test can depend on at most one undecided sign. A zero is a
    # contact in either closed half-interval for that sign.
    wants = {}
    for i, row in enumerate(tests):
        z = [signs[k]*s for k, s in row]
        if z.count(0) > 1:
            continue
        if any(x*y < 0 for g in (z[:2], z[2:]) for x, y in combinations(g, 2)):
            continue
        if 0 not in z:
            return (i,)
        j = z.index(0)
        key, parity = row[j]
        other = (1, 0, 3, 4, 2)[j]
        required = parity*z[other]
        if (key, -required) in wants:
            return (wants[key, -required], i)
        wants[key, required] = i
    return None


def det(a, b, c):
    return dot(cross(a, b), c)


def circle(b, c, chart, t, sign):
    half = scale(b, rat(1, 2))
    u = add(scale(sub(c, half), rat(1)-t*t), scale(cross(b, c), rat(2*sign)*t))
    return add(half, scale(u, rat(chart)*(rat(1)+t*t).inv()))


def excluded(e, stage):
    if not stage:
        u, v = T[e]
        return [(1,-1000,0), (1,0,1000), (-1,-1000,u), (-1,v,1000)]
    if e == 18:
        return [(1,-1000,-72), (1,72,1000), (-1,-1000,65), (-1,250,1000)]
    return [(1,72,1000), (-1,-1000,0)]


def filter_angles(p, e, stage):
    tests = [terms(*test) for test in BLOCKS[e, stage]]
    keys = sorted({k for row in tests for k, _ in row})
    hist = Counter()

    def visit(chart, al, ah, bl, bh, depth):
        t = I(al, ah)
        d = circle(p[e], p[3], -1 if stage else chart, t, -1)
        p[92] = d
        if stage:
            p[93] = circle(d, p[e], chart, I(bl, bh), 1)
        signs = {}
        for key in keys:
            a, b, c, z = (p[i] for i in key)
            if not stage and chart == 1 and 3 in key and 92 in key:
                # The first tip approaches 3 at t=0. Remove 2|t|/(1+t²).
                assert key[-1] == 92 and (al >= 0 or ah <= 0)
                way = sub(cross(p[3], p[e]), scale(sub(p[3], scale(p[e], rat(1,2))), t))
                z = add(p[3], way if al >= 0 else scale(way, rat(-1)))
            x = det(sub(b, a), sub(c, a), sub(z, a))
            signs[key] = 1 if x.lo > 0 else -1 if x.hi < 0 else 0
        reason = collision(tests, signs)
        if reason:
            hist[reason] += 1
            return
        assert depth < 24
        if ah-al >= bh-bl:
            mid = (al+ah)//2
            visit(chart, al, mid, bl, bh, depth+1)
            visit(chart, mid, ah, bl, bh, depth+1)
        else:
            mid = (bl+bh)//2
            visit(chart, al, ah, bl, mid, depth+1)
            visit(chart, al, ah, mid, bh, depth+1)

    for chart, lo, hi in excluded(e, stage):
        if stage:
            visit(chart, T[e][0]*M, T[e][1]*M, lo*M, hi*M, 0)
        else:
            visit(chart, lo*M, hi*M, 0, 0, 0)
    return sum(hist.values())


def negative_turn(p):
    # The new edge from 19 to Z pierces (4,18,32) as Z approaches 18.
    a, b, c = p[4], p[18], p[32]
    g = cross(sub(b, a), sub(c, a))
    assert dot(g, scale(a, rat(-1))).hi < 0
    for i in (760, 780, 800):
        d = circle(b, p[3], -1, I(i*M, min(i+20, 806)*M), -1)
        for j in (-72, -36):
            s = I(j*M, (j+36)*M)
            z = circle(d, b, 1, s, 1)
            w = sub(scale(sub(b, scale(d, rat(1,2))), s), cross(d, b))
            assert dot(g, w).lo > 0
            assert min(det(w,a,b).lo, det(w,b,c).lo, det(z,c,a).lo) > 0


def closing(p, chart):
    b, c, e = p[18], p[3], p[20]
    hist = Counter()

    def why(t, u, s):
        d = circle(b, c, -1, t, -1)
        a = circle(e, c, -1, u, -1)
        z = circle(d, b, chart, s, 1)
        if (det(b,d,e).hi < 0 < det(b,d,a).lo and
                det(e,a,d).hi < 0 < det(e,a,b).lo):
            return "outer arcs"
        q = dot(a, z)
        if 2*q.lo <= -Q or q.hi >= Q:
            return None
        v = scale(cross(z, a), ((rat(2)+rat(4)*q)*(rat(1)-q).inv()).root())
        den = (rat(2)+rat(2)*q).inv()
        for sg in (-1, 1):
            y = scale(add(add(a, z), scale(v, rat(sg))), den)
            if det(e,a,y).hi < 0 and dot(e,y).hi*10 < 9*Q:
                continue
            if chart == 1:
                # z-b is a positive multiple of w.
                w = sub(cross(d, b), scale(sub(b, scale(d, rat(1,2))), s))
                if (det(b,d,w).hi < 0 < det(b,d,y).lo and
                        det(z,y,d).hi < 0 < det(w,y,b).lo):
                    continue
            elif (det(d,z,a).hi < 0 < det(d,z,y).lo and
                  det(a,y,z).hi < 0 < det(a,y,d).lo):
                continue
            return None
        return "both branches"

    def visit(box, depth):
        outcome = why(*(I(l, h) for l, h in box))
        if outcome:
            hist[outcome] += 1
            return
        assert depth < 24
        j = max(range(3), key=lambda i: box[i][1]-box[i][0])
        l, h = box[j]
        m = (l+h)//2
        for pair in [(l, m), (m, h)]:
            visit(box[:j]+[pair]+box[j+1:], depth+1)

    ranges = [T[18], T[20], (0, 72) if chart == 1 else (65, 250)]
    visit([(l*M, h*M) for l, h in ranges], 0)
    return hist["outer arcs"], hist["both branches"]


def one_change(p, links):
    # Exactly the original ten full stars. Edges in these faces stay unit.
    faces = {frozenset((t, j, row[i-1])) for t, row in links.items() if t < 30
             for i, j in enumerate(row)}
    assert len(faces) == 43 and set.union(*(set(f) for f in faces)) == set(range(35))
    support = {i for group in BLOCKS.values() for test in group for i in test if i < 92}
    assert support == {2, 3, 4, 7, 15, 16, 17, 18, 19, 20, 30, 31, 32}
    witnesses = {
        16: (1,9,2,15,16), 19: (4,30,3,18,19), 20: (1,2,3,15,20),
        31: (2,7,4,31,32), 32: (30,31,4,18,32),
    }
    for k in sorted(support):
        neighbors = sorted({i for f in faces if k in f for i in f if i != k})
        if k not in witnesses:
            def independent(a, b, c, d):
                v = det(sub(p[b], p[a]), sub(p[c], p[a]), sub(p[d], p[a]))
                return v.lo > 0 or v.hi < 0
            assert any(independent(*q) for q in combinations(neighbors, 4))
            continue
        o, a, b = (p[i] for i in neighbors)
        n = cross(sub(a, o), sub(b, o))
        x = list(p)
        x[k] = sub(p[k], scale(n, rat(2)*dot(sub(p[k], o), n)*norm2(n).inv()))
        i, j, a, b, c = witnesses[k]
        assert any({i, j} <= f for f in faces) and frozenset((a, b, c)) in faces
        assert len({i, j, a, b, c}) == 5 and pierces(x, i, j, a, b, c)
    print("support, pinned by four neighbors, blocked reflections", len(support),
          len(support)-len(witnesses), len(witnesses))


def verify():
    points, links, _ = family(I(0, Q//LIMIT))
    incidences(links)
    one_change(points, links)
    p = {i: sub(x, points[19]) for i, x in enumerate(points[:33])}
    leaves = [filter_angles(p, e, stage) for e in (18, 20) for stage in (0, 1)]
    negative_turn(p)
    result = [closing(p, chart) for chart in (1, -1)]
    print("filters, closures", leaves, result)
    assert leaves == [30, 786, 32, 26]
    assert result == [(0, 4), (722, 839)]


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
