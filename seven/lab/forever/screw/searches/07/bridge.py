"""Shut-hinge construction for the strip between fan and band."""

from fractions import Fraction
from itertools import combinations, product

import band
import corner
import fourth
import peak
import series
import uzp
from arc07 import ZERO, P, segment
from fourth import restrict
from neighbor import SCALE, cross, dot, minus, mul, plus
from sheet07 import ONE as UNIT
from sheet07 import Rate, lift

UNIT_R = P // 10**15
RT = -399869375202392 * UNIT_R
RU = -385334915065070 * UNIT_R


def cells():
    # Repeat the root boxes of band, including both continuations
    # over each switch. Only the selected side is used in the proof.
    for j, group in enumerate(band.GROUPS):
        active = group[2]
        rad = P // (10**18 if j == 0 else 10**13 if active else 10**14)
        for x in band.prediction_cells(group):
            yield band.check(x, active, rad)[0], ZERO, RT + UNIT_R, P
    yield uzp.root(True)[0], ZERO, -P, RU
    yield uzp.root(False)[0], ZERO, RU + UNIT_R, P
    yield fourth.root(), ZERO, -P, P

    r = segment(corner.L, corner.R, 10**6)
    x = corner.center(r)
    for i in (-1, 0):
        t = segment(i, i + 1, 1)
        mid = (corner.L + corner.R) // 2
        rr = segment(corner.L, mid, 10**6) if i < 0 else segment(mid, corner.R, 10**6)
        assert rr.c == restrict(r, t).c
        args = tuple(restrict(v, t).polynomial() for v in x)
        A, _, _, m, *_ = corner.solve(args, rr, P // 10**19)
        yield (*A[:2], A[3], rr, A[2]), m.v, -P, RT


def build(box, m, dt):
    u, t, w, r, z = (Rate(lift(v)) for v in box)
    d = Rate(lift(dt, 1), UNIT)
    X = peak.geometry(u, t, w - d, r, z + d)
    one = Rate(UNIT)
    zero = one * 0
    q = [d * (100 * one).reciprocal()] * 14
    q[0], q[8], q[10] = one, zero, zero
    q[11] += Rate(lift(m))
    V = peak.inverse(X, q)
    G = peak.inverse(X, [one if i == 8 else zero for i in range(14)])
    row = peak.normal(X, "ART")
    b = dot(row, G["T"])
    h = dot(row, V["T"]) - 50 * d
    assert -34 * P < b.v.lo and b.v.hi < -23 * P
    assert 660 * P < h.d.lo and h.d.hi < 1102 * P
    for key, low in (("UZPU", 49), ("AJGA", 18)):
        v = dot(peak.normal(X, key[:3]), V[key[-1]])
        assert 10 * v.d.lo > low * P
    p = -h.v * b.v.reciprocal()

    def values(D):
        return {i: tuple(a.v for a in v) for i, v in D.items()}

    X, V, G = map(values, (X, V, G))
    Y = {i: plus(v, mul(G[i], p)) for i, v in V.items()}
    fourth.finish(X, Y)
    # Upper bound for the gap on this motion. At the E corner of
    # BED the transverse displacement points into the UZP half-plane.
    n = cross(X["B"], X["C"])
    H = cross(X["C"], X["P"])
    a = dot(n, Y["U"])
    b = a + dot(n, n)  # Y_D = Y_U + n
    assert a.lo > 0 and dot(n, Y["B"]).lo > 0 and dot(n, Y["E"]).lo > 0
    assert (b * dot(n, Y["Z"]) - a * dot(n, Y["E"])).lo > 0
    assert dot(n, X["P"]).lo > 0 and dot(H, Y["P"]).lo > 0
    assert dot(H, n).lo > 0 and 3 * dot(H, n).hi < P
    assert 5 * dot(H, Y["C"]).lo > 4 * P
    return X, Y


def linear(a):
    q = P // SCALE
    return peak.Form(*(x // q for x in a.c[:3]), e=(a.err + sum(map(abs, a.c[3:]))) // q + 4)


def convert(D):
    return {i: tuple(map(linear, v)) for i, v in D.items()}


STAR = {f for f in peak.FACES if "A" in f}
TESTS = [(f, g, False) for f, g in combinations(peak.FACES, 2)]
TESTS.extend((f, g, True) for f, g in product(peak.FACES, repeat=2))


def check(X, Y, alt, f, g, later):
    if not later:
        if "BGF" in (f, g) and {f, g} & {"UCS", "USZ", "CVS"}:
            # Support from BGF toward the other triangle. At S use
            # Y_B - Y_S = .07 N before any interval subtraction.
            n = peak.normal(X, "BGF")
            rays = [minus(X[i], X["B"]) for i in "UC"]
            rays.extend([cross(X["B"], X["C"]), minus(Y["F"], Y["V"])])
            return all(dot(n, v).lo > 0 for v in rays)
        ce = ("E" in f and "C" in g) or ("C" in f and "E" in g)
        return series.separates(X, alt if ce else Y, f, g, False, peak.LIMIT)
    if series.separates(X, Y, f, g, True, peak.LIMIT):
        return True
    if peak.supports_old(X, Y, f, g) or peak.supports(X, Y, f, g):
        return True
    if not (f in STAR and g in STAR and set(peak.LIMIT[f]) & set(peak.LIMIT[g]) == {"A"}):
        return False
    for face in ("AOR", "AJG", "UOA", "sum"):
        if face == "sum":
            n = plus(peak.normal(X, "AOR"), peak.normal(X, "UOA"))
            plane = "AO"
        else:
            n = peak.normal(X, face)
            plane = face
        if all(
            (s * dot(n, minus(X[i], X["A"]))).lo > 0
            for tri, s in ((f, -1), (g, 1))
            for i in tri
            if i not in plane
        ):
            return True
    return False


def pending(X0, Y0, todo):
    X, Y = convert(X0), convert(Y0)
    peak.finish(X, Y)
    # Only UZPZ can be the limiting comparison at a split match.
    # All other symbolic rows see a later product smaller than 4/5.
    for face, tips in (
        ("UOA", "D"),
        ("UZP", "D"),
        ("UPO", "Iy"),
        ("BGF", "SXWV"),
        ("CLV", "ZEYwx"),
    ):
        n = mul(peak.normal(X, face), -1 if face == "CLV" else 1)
        assert all(5 * dot(n, Y[i]).hi < 4 * SCALE for i in tips)
    alt = Y | {"E": plus(Y["C"], cross(X["B"], X["C"]))}
    return [item for item in todo if not check(X, Y, alt, *item)]


def pairs(X, Y, todo=TESTS, depth=0):
    rest = pending(X, Y, todo)
    if not rest:
        return 1
    assert depth < 14, (rest[:4], X["O"][1].c[0] / P, X["C"][0].c[0] / P)
    axis = 1 if depth < 2 or depth % 2 == 0 else 0

    def cut(D, sign):
        return {i: tuple(a.half(axis, sign) for a in v) for i, v in D.items()}

    return sum(pairs(cut(X, s), cut(Y, s), rest, depth + 1) for s in (-1, 1))


def area(boxes):
    # Integrate f-.83, skipping each entire switch bracket. The bounds
    # r_T, r_U come from band §1 and uzp §1 (width 10^-15 apiece).
    low, high = -400 * P // 1000, -365 * P // 1000
    pieces = []
    center = err = 0
    for box, left, right in boxes:
        w, r = box[2:4]
        assert not r.err and not any(r.c[2:]) and r.c[1] > 0
        a, b = max(r.lo, left), min(r.hi, right)
        if a >= b:
            continue
        pieces.append((a, b))
        x, y = (Fraction(v - r.c[0], r.c[1]) for v in (a, b))
        integral = sum(t * (y**i - x**i) / i for i, t in enumerate(w.c, 1))
        center += r.c[1] * integral - (b - a) * (83 * P // 100)
        err += (b - a) * w.err
    end = low
    for a, b in sorted(pieces + [(RT, RT + UNIT_R), (RU, RU + UNIT_R)]):
        assert a == end
        end = b
    assert end == high
    width = 4 * P // 100
    total = (high - low) * width
    return (center - err) / total, (center + err + 2 * UNIT_R * width) / total


def full():
    assert len(TESTS) == 1001 and len(peak.FACES) == len(set(peak.FACES)) == 26
    assert all(len(set(f)) == 3 for f in peak.LIMIT.values())
    assert peak.KEYS[8:12] == ["CLVC", "gap", "strain", "AORA"]
    count = 0
    boxes = []
    saved = peak.POSITIVE
    try:
        # As in band, UZPU is among the rows proved symbolically for delta>0.
        peak.POSITIVE = saved | {"UZPU"}
        for box, m, left, right in cells():
            X, Y = build(box, m, segment(0, 55, 10000))
            count += pairs(X, Y)
            boxes.append((box, left, right))
            if len(boxes) % 10 == 0:
                print(len(boxes), "root cells,", count, "face cells", flush=True)
    finally:
        peak.POSITIVE = saved
    assert len(boxes) == 47
    print(len(boxes), "root cells,", count, "face cells,", len(TESTS), "comparisons each")
    lo, hi = area(boxes)
    assert 64447377193 < lo * 10**11 <= hi * 10**11 < 64447377194
    print("area fraction in (64447377193,64447377194) / 10^11")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    full()
