"""Shared geometry in outward balls. No imports from the draft."""

from flint import arb as R, ctx
from itertools import pairwise

ctx.prec = 160


def add(*args):
    return tuple(map(sum, zip(*args, strict=True)))


def sub(x, y):
    return tuple(a - b for a, b in zip(x, y, strict=True))


def mul(x, t):
    return tuple(t * v for v in x)


def dot(x, y):
    return sum(a * b for a, b in zip(x, y, strict=True))


def cross(x, y):
    return tuple(x[i - 2] * y[i - 1] - x[i - 1] * y[i - 2] for i in range(3))


def det(x, y, z):
    return dot(x, cross(y, z))


def norm2(x):
    return dot(x, x)


def ring(seq):
    return pairwise(seq + seq[:1])


def common(i, j, sgn):
    a0 = dot(i, j)
    assert -R(".5") < a0 < 1
    # Orthogonal to the difference, take the specified side of the midline.
    return add(
        mul(add(i, j), 1 / (2 + 2 * a0)),
        mul(cross(i, j), sgn * ((1 + 2 * a0) / (2 * (1 - a0))).sqrt() / (1 + a0)),
    )


def turn(i, j, t):
    t = R(t)
    axis = mul(i, R(".5"))
    return add(
        axis, mul(sub(j, axis), (1 - t * t) / (1 + t * t)), mul(cross(i, j), 2 * t / (1 + t * t))
    )


def cell(lo, hi, i=0, n=1):
    lo, hi = R(lo), R(hi)
    return lo + (hi - lo) * R(2 * i + 1, 1) / (2 * n)


h = R(3).sqrt() / 2
a = (R(1), R(0), R(0))
b = (R(".5"), h, R(0))
k = (R(0), R(0), R(1))
zero = mul(a, 0)
W = tuple(map(R, (".3", ".88", ".37")))


def frame(w, r):
    y = (w - R(".25")) / h
    v = (1 - r) / (2 * h)
    o = R(".5"), y, (R(".75") - y * y).sqrt()
    c = r, v, (1 - r * r - v * v).sqrt()
    return o, c, add(b, c), cross(b, c)


def tri_normal(X, F):
    i, j, k = F
    return cross(sub(X[j], X[i]), sub(X[k], X[i]))


def link(X, code, u, v, sign):
    origin, x, y, z, tail, start, mid, end = code
    p, q, s, m = (sub(X[i], X[origin]) for i in (x, y, z, tail))
    A = turn(p, q, u)
    B = turn(m, s, v)
    for name, vec in zip([start, mid, end], [A, common(A, B, sign), B], strict=True):
        X[name] = add(X[origin], vec)
    return A, sub(X[mid], X[origin]), B


def tip_derivative(p, q, y, dp, dq):
    # Write the derivative in the tangent plane as an angular velocity crossed with y.
    den = det(p, q, y)
    assert den.abs_lower() > 0
    omega = sub(mul(p, dot(y, dq)), mul(q, dot(y, dp)))
    return mul(cross(omega, y), 1 / den)


def transport(p, dp, s, rate):
    # (p x p') x s = (p.s) p' - (p'.s) p
    return add(mul(dp, R(".5")), mul(p, -dot(dp, s)), mul(cross(p, s), rate))


old = "UOA UAB UBC BDC UCS USZ UZP UPO AGB BGF BFE BED".split()
ext = "AOR ART ATJ AJG CDI CIL CLV CVS".split()
extra = "DEX DXY DYW DWI".split()
rim = "SZPORTJGFEDILV"


def topology(faces, bound, inner):
    from collections import Counter

    vertices = set("".join(faces))
    assert (set(bound) | set(inner)) == vertices
    edges = Counter(edge for tri in faces for edge in ring(tri))
    assert max(edges.values()) == 1
    assert set(k for k in edges if k[::-1] not in edges) == set(ring(bound))
    assert len(vertices) - len({frozenset(e) for e in edges}) + len(faces) == 1
    for v in vertices:
        arcs = [(i, j) for face in faces if v in face for i, j in ring(face) if v not in (i, j)]
        if v in inner:
            assert len(arcs) == inner[v]
            start = stop = arcs[0][0]
        else:
            start = bound[(bound.index(v) + 1) % len(bound)]
            stop = bound[bound.index(v) - 1]
        path = dict(arcs)
        while start in path:
            start = path.pop(start)
        assert not path and start == stop
