"""Classify all injective completions at center 5 with the nine-star patch frozen."""

from collections import Counter
from long_straight_diamond import patch
from check import I, Q, rat, scale, dot, sub, cross, add, norm2

TESTS = [
    (34, 30, 5, 6, 24), (3, 4, 5, 34, 30), (30, 31, 5, 24, 33),
    (24, 25, 5, 33, 34), (34, 5, 4, 30, 31), (6, 24, 5, 34, 30),
    (33, 34, 4, 5, 30), (34, 5, 6, 24, 25), (34, 5, 0, 1, 7),
]


def collision(p, i, j, a, b, c):
    def det(u, v, w, x):
        return dot(cross(sub(p[v], p[u]), sub(p[w], p[u])), sub(p[x], p[u]))

    def same(*vals):
        return all(z.lo > 0 for z in vals) or all(z.hi < 0 for z in vals)

    return same(det(a,b,c,i), -det(a,b,c,j)) and same(
        det(i,j,a,b), det(i,j,b,c), det(i,j,c,a))


def pinch(a, b, c, x, y):
    """Exclude link order x,y,a,b,c on both sides of y = b, including equality."""
    def det(r, s, t):
        return dot(r, cross(s, t))

    # y-b is parallel to w on the circle z.a = 1/2. Its coefficient
    # has the sign of det(a,b,y). Keep the zero case in the proof.
    w = cross(a, add(b, y))
    return all(z.lo > 0 for z in (
        rat(1, 2) + dot(b, y),
        -det(a, b, c), -det(w, b, c), det(c, y, a),
        -det(x, a, b), -det(b, x, w), det(a, x, y),
    ))


def pattern(p):
    """Every chord comparison and every determinant sign except slot 4."""
    short = {(0, 3), (0, 4), (4, 6)}
    for i in range(7):
        for step in (2, 3):
            j = (i + step) % 7
            ds = norm2(sub(p[i], p[j]))
            if tuple(sorted((i, j))) in short:
                if ds.hi >= Q:
                    return False
            elif ds.lo <= Q:
                return False
        if i != 4:
            z = dot(p[i-1], cross(p[i], p[(i+1) % 7]))
            if (z.lo <= 0 if i in (0, 3) else z.hi >= 0):
                return False
    return True


def verify():
    points, links = patch()
    p = [sub(v, points[5]) for v in points] + [None, None]
    ring = [30, 4, 7, 6, 24, 33, 34]
    faces = {frozenset((t, j, row[i-1])) for t, row in list(links.items()) + [(5, ring)]
             for i, j in enumerate(row)}
    for i, j, a, b, c in TESTS:
        assert len({i, j, a, b, c}) == 5
        assert frozenset((a, b, c)) in faces and any({i, j} <= f for f in faces)
    d = p[24]
    mid = scale(d, rat(1, 2))
    u = sub(p[6], mid)
    v = cross(d, u)
    one, two = rat(1), rat(2)
    hist = Counter()

    def visit(lo, hi, chart, sign, depth):
        t = I(lo, hi)
        if depth >= 4:
            w = (one + t*t).inv()
            p[33] = add(mid, scale(add(scale(u, one-t*t), scale(v, two*t)), rat(chart)*w))
            q = dot(p[33], p[30])
            if 2*q.lo > -Q and q.hi < Q:
                k = ((two + rat(4)*q)*(one-q).inv()).root()
                p[34] = scale(add(add(p[33], p[30]), scale(cross(p[33], p[30]), rat(sign)*k)),
                              (two + two*q).inv())
                for m, z in enumerate(TESTS):
                    if collision(p, *z):
                        hist["pierce", m] += 1
                        return
                if pinch(p[30], p[4], p[7], p[33], p[34]):
                    hist["pinch"] += 1
                    return
                if depth >= 8:
                    for i in range(7):
                        for k in (2, 3):
                            a,b,c,e = [p[ring[j%7]] for j in (i,i+1,i+k,i+k+1)]
                            z = [dot(b,cross(c,e)), -dot(a,cross(c,e)),
                                 -dot(e,cross(a,b)), dot(c,cross(a,b))]
                            if all(x.lo > 0 for x in z) or all(x.hi < 0 for x in z):
                                hist["arcs"] += 1
                                return
                if sign == 1 and pattern([p[i] for i in ring]):
                    hist["pattern"] += 1
                    return
        assert depth < 38, ("unresolved", chart, sign, lo, hi)
        m = (lo+hi)//2
        visit(lo, m, chart, sign, depth+1)
        visit(m, hi, chart, sign, depth+1)

    for chart in (-1, 1):
        for sign in (-1, 1):
            visit(-Q, Q, chart, sign, 0)
    print("terminal intervals, reasons", sum(hist.values()), hist)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
