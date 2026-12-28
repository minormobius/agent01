"""Integer replay of the four independent flaps in free_flaps.md.

Only the suggestions for the weights and left inverses use floats.
The checks take integer proposals and cover whole closed boxes.
"""

import json
from itertools import combinations
from math import isqrt

from check import Q, add, cross, dot, here, scale, sub
from contact import CAPS, T, positions
from stack import stacks

# Jet(v,x,y,r) encloses (v+x*s+y*t+[-r,r])/D on the unit square |s|,|t|<=1.
D = 10**12


def up(u):
    return -(-u // D)


class Jet:
    __slots__ = "r", "v", "x", "y"

    def __init__(self, v, x=0, y=0, r=0):
        self.v, self.x, self.y, self.r = v, x, y, r

    def width(a):
        return abs(a.x) + abs(a.y) + a.r

    def __add__(a, b):
        return Jet(a.v + b.v, a.x + b.x, a.y + b.y, a.r + b.r)

    def __neg__(a):
        return Jet(-a.v, -a.x, -a.y, a.r)

    def __sub__(a, b):
        return a + -b

    def __mul__(a, b):
        return Jet(
            a.v * b.v // D,
            (a.x * b.v + a.v * b.x) // D,
            (a.y * b.v + a.v * b.y) // D,
            3 + up(a.width() * b.width() + abs(a.v) * b.r + abs(b.v) * a.r),
        )

    def inv(a):
        q = a.v - a.width()
        assert q > 0
        return Jet(
            D * D // a.v,
            -a.x * D**2 // a.v**2,
            -a.y * D**2 // a.v**2,
            4 + (a.r * q + a.width() ** 2) * D**2 // (q * a.v**2),
        )

    def root(a):
        q = isqrt((a.v - a.width()) * D)
        assert q > 0
        c = isqrt(a.v * D)
        assert a.width() * D <= 2 * c * c
        return Jet(
            c,
            a.x * D // (2 * c),
            a.y * D // (2 * c),
            6 + a.r * D // (2 * q) + a.width() ** 2 * D**2 // (8 * q**3),
        )


def apex(a, b, c, sign):
    u, v = sub(b, a), sub(c, a)
    q = dot(u, v)
    w = (two * (onej + q + q) * (onej - q).inv()).root()
    return add(
        a,
        scale(
            add(add(u, v), scale(cross(u, v), w if sign == 1 else -w)),
            (two * (onej + q)).inv(),
        ),
    )


def fixed(a):
    assert Q % D == 0 and a.hi - a.lo < Q // D
    return Jet(a.lo * D // Q, r=2)


onej = Jet(D)
two = Jet(2 * D)
central = [tuple(map(fixed, p)) for p in positions()]
h = Jet(3 * D // 4).root()


def geom(u, v, r):
    P = central.copy()
    for label, j, w, e, sign in [
        (1, Jet(u, r), 5, 7, -1),
        (9, Jet(v, 0, r), 11, 12, 1),
    ]:
        m = (onej + j * j).inv()
        x = h * (onej - j * j) * m
        P[w] = add(P[label], (-x if sign == -1 else x, Jet(-D // 2), h * two * j * m))
        P[e] = apex(P[label], P[3], P[w], sign)
    P[14] = apex(P[3], P[7], P[12], 1)
    return P


K = [2, 0, 1, 4, 3, 6, 10, 9]
core_faces = [T[i] for i in (1, 2, 4, 5, 11, 12)]
sector_faces = [T[i] for i in (3, 6, 7, 13, 14, 15)] + CAPS[:2]


# K lists the eight shared vertices. Each sector reuses 2 and 10
# as the *new* V4 vertices, with fresh displacement columns.
def normal(P, f):
    a, b, c = (P[i] for i in f)
    return cross(sub(b, a), sub(c, a))


def matrix(P, core):
    """Sparse rows on the shared 24 components, or the 32 sector components."""

    G, H = [], []

    def mark(j, d):
        if core:
            return list(zip(range(3 * K.index(j), 3 * K.index(j) + 3), d))
        idx = {1: 1, 3: 4, 9: 8, 2: 11, 5: 14, 7: 17, 10: 20, 11: 23, 12: 26, 14: 29}[j]
        return list(zip(range(idx, idx + 3), d))

    faces = core_faces if core else sector_faces
    edges = set()
    for i, outer in ((0, 2), (10, 10)):
        for j in T[i] if core else [outer]:
            G.append(mark(j, normal(P, T[i])))
    for f in faces:
        n = normal(P, f)
        for j in f:
            G.append(mark(j, n))
        for x, y in zip(f, f[1:] + f[:1]):
            if core or x not in [1, 3, 9] or y not in [1, 3, 9]:
                edges.add(tuple(sorted((x, y))))
    if core:
        edges.update([(1, 2), (9, 10)])
    for i, j in sorted(edges):
        H.append(mark(i, sub(P[i], P[j])) + mark(j, sub(P[j], P[i])))
    if not core:
        # Four-step chords. Columns 0 and 7 are scalar products with
        # the template chord direction at the corresponding V0.
        for j, i, k in [(0, 2, 0), (6, 10, 7)]:
            H.append([(k, onej)] + mark(i, sub(P[i], P[j])))
    assert (len(G), len(H)) == ((24, 15) if core else (26, 17)), (len(G), len(H))
    return G + H


def inverse(C, scales, n):
    # Weighted left inverse proposal, verified in integer arithmetic.
    x = [[(k, p.v / D) for k, p in row] for row in C]
    m = len(C)
    A = [[0.0] * (n + m) for _ in range(n)]
    for j, row in enumerate(x):
        for k, p in row:
            d = p * scales[j] ** 2
            A[k][n + j] = d
            for l, q in row:
                A[k][l] += q * d
    for i in range(n):
        f = A[i][i]
        pivot = [t / f for t in A[i][i + 1 :]]
        for j, a in enumerate(A):
            if i != j:
                d = a[i]
                a[i + 1 :] = [x - d * y for x, y in zip(a[i + 1 :], pivot)]
        A[i][i + 1 :] = pivot
    return [[round(t * D) for t in a[n:]] for a in A]


def midtimes(M, coeff, field, n):
    out = [0] * n
    for row, c in zip(M, coeff, strict=True):
        for k, z in row:
            out[k] += getattr(z, field) * c
    return [a // D for a in out]


def product(coeff, rows):
    return [
        sum(t * u for t, u in zip(col, coeff, strict=True)) // D
        for col in zip(*rows, strict=True)
    ]


def preliminary(M, t, w, ng=26):
    n = len(t)
    R = inverse(M, [q / D for q in w[:ng]] + [250.0] * (len(w) - ng), n)
    delta = [a - b for a, b in zip(t, midtimes(M, w, "v", n), strict=True)]
    w = [q + r for q, r in zip(w, product(delta, R), strict=True)]
    x = product(midtimes(M, w, "x", n), R)
    y = product(midtimes(M, w, "y", n), R)
    return R, [Jet(a, -b, -c) for a, b, c in zip(w, x, y, strict=True)]


def residual(M, t, w):
    e = [Jet(-a) for a in t]
    for q, row in zip(w, M, strict=True):
        for k, z in row:
            e[k] = e[k] + q * z
    return [abs(x.v) + x.width() for x in e]


def defect(M, R):
    # column k of Z = bound on row k of I - R M
    cols = []
    for i, a in enumerate(R):
        e = [0] * len(R)
        r = [0] * len(R)
        e[i] = -(D**2)
        for c, row in zip(a, M, strict=True):
            for k, j in row:
                e[k] += c * j.v
                r[k] += abs(c) * j.width()
        cols.append([up(abs(x) + y) for x, y in zip(e, r, strict=True)])
    return cols


def pass_box(m, R, w, ng, e, *, wide=False):
    # Integer verification starts here. The nonnegative column bounds
    # on the defect control both the multiplier correction and the
    # norm of a displacement in terms of the tested rows.

    Z = defect(m, R)
    if any(sum(c) * 2 > D for c in Z):
        return False
    p = [0] * len(e)
    term = e
    Zt = list(zip(*Z, strict=True))
    # Ten terms of the geometric series, then its 1-norm tail.
    for _ in range(10):
        p = [a + b for a, b in zip(p, term, strict=True)]
        term = [up(sum(x * y for x, y in zip(row, term, strict=True))) for row in Zt]
    tail = 2 * sum(term)
    if max(sum(abs(x) for x in row) for row in R) > (256 if wide else 32) * D:
        return False
    total = 0
    for i, (q, col) in enumerate(zip(w, zip(*R, strict=True), strict=True)):
        peak = max(abs(x) for x in col)
        loss = q.width() + up(
            sum(abs(x) * y for x, y in zip(col, p, strict=True)) + peak * tail
        )
        too_small = 5 * (q.v - loss) < 2 * peak if wide else 2 * (q.v - loss) < peak
        if i < ng and (q.v <= loss or too_small):
            return False
        total += abs(q.v) + loss
    return total <= 3000 * D


def seed(data, a, b):
    W = data["weights"]
    lo, hi = data["lo"], data["hi"]
    n = len(W) - 1
    scale = hi - lo
    i, x = divmod((a - lo) * n, scale)
    j, y = divmod((b - lo) * n, scale)
    return [
        sum(
            W[i + u][j + v][k] * p * q
            for u, p in enumerate((scale - x, x))
            for v, q in enumerate((scale - y, y))
        )
        // scale**2
        for k in range(len(W[0][0]))
    ]


def check(data, u, v, r):
    P = geom(u, v, r)
    if not clear(P):
        return False
    m = matrix(P, False)
    t = data["target"] + [0] * 21
    R, w = preliminary(m, t, seed(data, u, v))
    return pass_box(m, R, w, 26, residual(m, t, w))


def clear(P, *, wide=False):
    # A variation of one moving parent travels through at most two
    # successive solves with inverse column bounds two or four.
    for tip, a, b, c in [(7, 1, 3, 5), (12, 9, 3, 11), (14, 3, 7, 12)]:
        x, y, z = (sub(P[tip], P[j]) for j in (a, b, c))
        det = dot(cross(x, y), z)
        if (4 if wide else 2) * (abs(det.v) - det.width()) <= D:
            return False
    for f, g in combinations([T[0], T[10]] + core_faces + sector_faces, 2):
        if len(set(f) & set(g)) == 2:
            a, b = set(f) & set(g)
            assert (f.index(a) - f.index(b)) % 3 == (g.index(b) - g.index(a)) % 3
            i, j = set(f) ^ set(g)
            dist2 = sum(max(0, abs(t.v) - t.width()) ** 2 for t in sub(P[i], P[j]))
            if dist2 * 16 <= (1 if wide else 9) * D**2:
                return False
    return True


def basecheck(data):
    w = [Jet(x) for x in data["base"]]
    m = matrix(central, True)
    R = inverse(m, [1.0] * len(m), 24)
    assert pass_box(m, R, w, 24, [0] * 24)
    t = [Jet(x) for x in data["target"]]
    z = [Jet(0)] * 3
    p = (
        z
        + [q * t[0] for q in sub(central[0], central[2])]
        + t[1:4]
        + z
        + t[4:7]
        + [q * t[7] for q in sub(central[6], central[10])]
        + z
        + t[8:11]
    )
    rhs = [
        -(p[3 * i + j] + (-p[3 * l + j] if j == 1 else p[3 * l + j]))
        for i, l in enumerate([2, 1, 0, 4, 3, 5, 7, 6])
        for j in range(3)
    ]
    err = sum(residual(m, [q.v for q in rhs], w)) + sum(q.width() for q in rhs)
    print("Shared row residual in units of 1e-12:", err, flush=True)
    assert err * 10**7 < D


def counts():
    fixed = 36 * 4 * 2048 * 65536 * 5000**2
    mixed = 36 * 2 * 1000**2 * (70000 * 320000) ** 3
    free = 36 * 2 * 20000000**4 * (10000000 * 32000000) ** 3
    assert fixed == 483183820800000000
    assert mixed == 809238528 * 10**30
    assert free == 37748736 * 10**67
    print("Layer ceilings:", fixed, mixed, free)
    first = {}
    for k, _, _, n in stacks(220):
        count = -(-n // (512 * k))
        for limit in (fixed, mixed, free):
            if count > limit:
                first.setdefault(limit, k)
        if k in [65, 66, 70, 80, 118, 119, 125, 200, 205, 206, 210, 220]:
            cap = fixed if k < 90 else mixed if k < 150 else free
            print(k, count, "ppm upper (unclipped)", -(-(10**6 * cap) // count))

    assert first == {fixed: 66, mixed: 119, free: 206}


def all_boxes(data):
    assert data["lo"] == 7 * D // 8 and data["hi"] == 15 * D // 8
    assert len(data["base"]) == 39 and len(data["target"]) == 11
    assert all(type(a) is int for a in data["base"] + data["target"])
    assert len(data["weights"]) == 9 and all(
        len(r) == 9 and all(len(w) == 43 and all(type(a) is int for a in w) for w in r)
        for r in data["weights"]
    )

    basecheck(data)
    half = D // 64
    num = {}

    def visit(x, y, r):
        if check(data, x, y, r):
            num[r] = num.get(r, 0) + 1
            return
        assert r * 2 > D // 1024 and r % 2 == 0, (x, y, r)
        for dx in [-r // 2, r // 2]:
            for dy in [-r // 2, r // 2]:
                visit(x + dx, y + dy, r // 2)

    for x in range(data["lo"] + half, data["hi"], 2 * half):
        for y in range(data["lo"] + half, data["hi"], 2 * half):
            visit(x, y, half)

    assert sum(n * 4 * r * r for r, n in num.items()) == D * D
    for r, n in sorted(num.items()):
        assert D % (2 * r) == 0
        print(n, "closed squares of side 1/" + str(D // (2 * r)))
    print("PASS. All four parameters independent on [7/8,15/8].")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    counts()
    all_boxes(json.loads((here / "free_flaps.json").read_text()))
