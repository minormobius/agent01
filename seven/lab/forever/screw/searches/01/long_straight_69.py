"""Uniform exclusion at the sole individually blocked fourth-ring center."""

from collections import Counter
from math import isqrt

from long_straight_19 import I, Q, M, add, sub, scale, dot, rat, cross, det, circle, terms, collision
from long_straight_19_refit import rebuild, cover
from long_straight_diamond import identify

# In a first-tip test label 97 is local to the side under consideration.
# In final tests 97,98 are the tips on 70,78 and 99 is between them.
TESTS = {
    70: [(34,52,69,70,97), (70,97,52,66,71), (70,97,4,30,31),
         (69,97,52,70,71), (69,97,4,31,32)],
    78: [(31,76,69,78,97), (31,46,69,78,97), (69,97,30,34,44)],
    0: [(98,99,33,34,47), (98,99,44,69,78), (4,31,69,97,99),
        (97,99,4,31,32), (44,78,69,98,99), (98,99,44,52,69),
        (33,34,69,98,99), (33,34,69,97,99), (69,99,33,34,47)],
}
ROWS = {i: [terms(*test) for test in cases] for i, cases in TESTS.items()}
OUT = {70: [(1,-1000,0), (1,0,850), (-1,161,1000)],
       78: [(1,0,1000), (-1,-1000,708)]}
IN = {70: [(1,850,1000), (-1,-1000,161)],
      78: [(1,-1000,0), (-1,708,1000)]}


def incidences(h):
    g, ids = identify(h)
    assert set(g[ids[69]]) & set(ids.values()) == {ids[j] for j in (70,52,44,78)}
    faces = {frozenset((t, j, row[i-1])) for t, row in h.items()
             for i, j in enumerate(row)}
    assert {f for f in faces if 69 in f} == {
        frozenset((69,i,j)) for i, j in ((70,52), (52,44), (44,78))}
    for e, cases in TESTS.items():
        added = [(69,e,97)] if e else [(69,70,97), (69,78,98), (69,97,99), (69,98,99)]
        pool = faces | set(map(frozenset, added))
        for i, j, a, b, c in cases:
            assert len({i,j,a,b,c}) == 5
            assert any({i,j} <= f for f in pool) and frozenset((a,b,c)) in pool


def hits(p, which, fixed):
    signs = {}
    for row in ROWS[which]:
        for key, _ in row:
            if key in signs:
                continue
            v = [p[i] for i in key]
            if fixed:
                e, tip, way = fixed
                if e in key and tip in key:
                    v[key.index(tip)] = add(p[e], way)
            a, b, c, d = v
            z = det(sub(b,a), sub(c,a), sub(d,a))
            signs[key] = 1 if z.lo > 0 else -1 if z.hi < 0 else 0
    return collision(ROWS[which], signs)


def rescale(p, e, chart, t, tip):
    if chart != 1:
        return None
    assert t.lo >= 0 or t.hi <= 0
    v = 52 if e == 70 else 44
    w = sub(cross(p[e], p[v]), scale(sub(p[v], scale(p[e], rat(1,2))), t))
    return v, tip, w if t.lo >= 0 else scale(w, rat(-1))


def first(p, e):
    def visit(chart, lo, hi, depth):
        t = I(lo, hi)
        p[97] = circle(p[e], p[52 if e == 70 else 44], chart, t, 1)
        if hits(p, e, rescale(p, e, chart, t, 97)):
            return 1
        assert depth < 18
        m = (lo+hi)//2
        return visit(chart, lo, m, depth+1) + visit(chart, m, hi, depth+1)

    return sum(visit(d, l*M, h*M, 0) for d, l, h in OUT[e])


def both(p):
    hist = Counter()

    def visit(d, j, al, ah, bl, bh, depth):
        t, s = I(al, ah), I(bl, bh)
        a = p[97] = circle(p[70], p[52], d, t, 1)
        b = p[98] = circle(p[78], p[44], j, s, 1)
        q = dot(a, b)
        if 2*q.hi < -Q:
            hist["no real root"] += 1
            return
        if q.hi < Q:
            q = I(max(q.lo, -Q//2), q.hi)
            root = (rat(2)+rat(4)*q)*(rat(1)-q).inv()
            assert root.lo >= 0
            f = I(isqrt(root.lo*Q), isqrt(root.hi*Q)+1)
            fixed = rescale(p, 78, j, s, 98)
            for k in (-f, f):
                p[99] = scale(add(add(a,b), scale(cross(b,a), k)), (rat(2)+rat(2)*q).inv())
                if not hits(p, 0, fixed):
                    break
            else:
                hist["both signs"] += 1
                return
        assert depth < 22
        if ah-al >= bh-bl:
            m = (al+ah)//2
            visit(d, j, al, m, bl, bh, depth+1)
            visit(d, j, m, ah, bl, bh, depth+1)
        else:
            m = (bl+bh)//2
            visit(d, j, al, ah, bl, m, depth+1)
            visit(d, j, al, ah, m, bh, depth+1)

    for d, l, h in IN[70]:
        for j, a, b in IN[78]:
            visit(d, j, l*M, h*M, a*M, b*M, 0)
    return hist


def verify():
    x, links, _ = cover(rebuild)
    incidences(links)
    p = [sub(a, x[69]) for a in x] + [None]*3
    leaves = [first(p, e) for e in (70, 78)]
    hist = both(p)
    print("circle filters, final rectangles", leaves, dict(hist))
    assert leaves == [14, 18] and hist == {"both signs": 112, "no real root": 95}


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
