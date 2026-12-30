"""Local cutoff on the whole shut-hinge interval. Python 3.10+, assertions on."""

import corner
import fourth
import peak
import uzp
from arc07 import ONE, ZERO, P, exact, segment
from fourth import E, outward, restrict
from neighbor import SCALE, cross, dot, minus, mul, plus
from uzp import rows


# Parameter order u,t,w,r,z.
def system(s, h, active):
    a, b, c, d, e, f, g = s.dd
    target = (s.v, s.d[1], h.v if active else s.d[0])
    J = (s.d[:3], (b, c, e), h.d[:3] if active else (a, b, d))
    dr = (s.d[3], g, h.d[3] if active else f)
    return target, J, dr


def predictor(r, active):
    dr = r + exact(385334915, 10**9)
    x = [
        exact(m, 10**9) + dr * exact(n, 1000)
        for m, n in zip(
            (357748533, 447177413, 855308754),
            (-932, 3296, 303) if active else (-1285, 1554, 303),
            strict=True,
        )
    ]
    for _ in range(6 if active else 4):
        f, J, _ = system(*rows((*x, r, ZERO)), active)
        x = tuple(y.polynomial() for y in minus(x, peak.solve(*J, *f)))
    return x


def check(args, active, rad):
    """Certify one root of S=S_t=H (or S=S_t=S_u) at z=0."""
    x = [v.polynomial() for v in args[:3]]
    f, J, _ = system(*rows((*x, *args[3:])), active)
    C = [tuple(t.polynomial() for t in peak.solve(*zip(*J, strict=True), *b[:3])) for b in E[:3]]
    box = (*(v.polynomial(rad) for v in x), *args[3:])
    s, h = rows(box)
    _, B, d = system(s, h, active)

    for j, row in enumerate(C):
        res = dot(row, f).norm
        lip = sum((dot(row, col) - int(i == j)).norm for i, col in enumerate(zip(*B, strict=True)))
        assert 3 * (res * P + lip * rad) < rad * P, (j, res, lip, rad)
    return box, s, h, B, d


def validate(box, s, h, B, d, active):
    # Differentiate before weighting the two equations. The multiplier
    # is held fixed at the point of evaluation in the quadratic form.
    nu = -s.d[0] * h.d[0].reciprocal() if active else ZERO
    slope = mul(peak.solve(*B, *d), -1)
    a, b = rows(box, [(v, ZERO, ZERO, ZERO, ZERO) for v in (*slope, ONE, ZERO)])
    k2 = -(a.dd[0] + nu * b.dd[0]) * (s.d[2] + nu * h.d[2]).reciprocal()
    if active:
        assert s.d[0].lo > 0 and h.d[0].hi < 0
    else:
        assert h.v.lo > 0
    assert s.d[2].hi < -650 * P and -14 * P < s.d[4].lo and s.d[4].hi < -6 * P
    assert h.d[2].hi < -4 * P
    assert s.dd[2].hi < 0 and ((s.dd[0] + nu * h.dd[0]) * s.dd[2] - s.dd[1] * s.dd[1]).lo > 0
    k = -(s.d[3] + nu * h.d[3]) * (s.d[2] + nu * h.d[2]).reciprocal()
    return k, k2, nu, slope


def faces(box, nu, chi, m=ZERO, critical=False):
    """Peak signs and the combined row on each column of the bar inverse.
    For critical=True eliminate the AORA coordinate using AJGA.
    """
    X = peak.geometry(*box)
    Y = peak.inverse(X, [ONE] + [m if i == 11 else ZERO for i in range(1, 14)])
    c, b, g, o, a = [X[i] for i in "CBGOA"]
    N, H = peak.normal(X, "UBC"), peak.normal(X, "UZP")
    assert dot(N, Y["U"]).lo > 0 and dot(H, N).lo > 0
    assert dot(Y["B"], Y["B"]).lo > 0
    l, f = [dot(minus(X[i], c), Y["C"]) for i in "LF"]
    assert (2 * l - f).lo > 0 and (2 * f - l).lo > 0
    assert o[2].lo * 2 > P
    j = peak.normal(X, "AGB")
    assert j[0].hi < 0 and j[2].lo > 0 and (j[1] * o[1] + j[2] * o[2]).hi < 0
    for i, k in ("UR", "OT", "RJ", "TG", "JB"):
        d = minus(X[i], X[k])
        assert dot(d, d).lo > 0
    cl = mul(peak.normal(X, "CLV"), -1)
    assert dot(cl, N).lo > 0 and dot(cl, minus(b, c)).lo > 0
    e = cross(minus(o, a), minus(g, a))
    assert (4 * b[1] * dot(e, e).sqrt()).lo > P
    art, ajg = peak.normal(X, "ART"), peak.normal(X, "AJG")
    for i, key in enumerate(peak.KEYS[1:], 1):
        V = peak.inverse(X, [ONE if k == i else ZERO for k in range(len(peak.KEYS))])
        aa = dot(art, V["T"])
        jj = dot(ajg, V["A"])
        bb = dot(H, V["U"])
        assert aa.hi < 0
        if i in (3, 11):
            assert jj.hi < 0
        if critical and i == 11:
            assert (aa + nu * bb).lo > 0
        else:
            assert (aa + nu * bb + chi * jj).hi < 0, (key, (aa + nu * bb + chi * jj).hi / P)
    fourth.finish(X, Y)
    return X, Y


def linear(v):
    q = P // SCALE
    return peak.Form(v.c[0] // q, v.c[1] // q, e=3 + (sum(map(abs, v.c[2:])) + v.err) // q)


def pairs(X, Y, depth=0):
    from contextlib import redirect_stdout
    from io import StringIO

    saved, enc = peak.POSITIVE, peak.enclose
    try:
        # The three special signs are proved separately for positive
        # delta. Keep the shared linear term across all positions.
        peak.POSITIVE = saved | {"UZPU"}
        peak.enclose = lambda m: {i: tuple(map(linear, v)) for i, v in m.items()}
        with redirect_stdout(StringIO()):
            peak.check_all(X, Y)
        return 1
    except AssertionError:
        if depth >= 6:
            raise
    finally:
        peak.POSITIVE, peak.enclose = saved, enc

    def cut(D, t):
        return {i: tuple(restrict(v, t) for v in vs) for i, vs in D.items()}

    return sum(
        pairs(cut(X, t), cut(Y, t), depth + 1) for t in (segment(-1, 0, 1), segment(0, 1, 1))
    )


GROUPS = (
    (-400000, -399840, True, 2),
    (-399840, -396000, True, 4),
    (-396000, -392000, True, 4),
    (-392000, -388000, True, 4),
    (-388000, -385350, True, 4),
    (-385320, -372600, False, 16),
    (-372350, -365000, False, 8),
)


def prediction_cells(group):
    lo, hi, active, n = group
    r = segment(lo, hi, 10**6)
    x = predictor(r, active)
    for j in range(n):
        t = segment(2 * j - n, 2 * j + 2 - n, n)
        v = tuple(restrict(a, t).polynomial() for a in (*x, r, ZERO))
        f, J, _ = system(*rows(v), active)
        x1 = tuple(a.polynomial() for a in minus(v[:3], peak.solve(*J, *f)))
        yield (*x1, *v[3:])


def boundary(box, s, h, nu, slope):
    # z derivative on the face AJGA=0, along the old root.
    u, t, w, r, _ = box
    a, b, _ = corner.evaluate((u, t, ZERO, w), r)
    v = (*slope, ONE)
    du = lambda v: (*v.dd[:2], v.dd[3], v.dd[5])
    dn = -dot(plus(du(s), mul(du(h), nu)), v) * h.d[0].reciprocal()
    d = (*slope[:2], ZERO, slope[2], ONE)
    der = dot(plus(corner.jac(a)[2], mul(corner.jac(b)[2], nu)), d) + dn * b.d[2]

    assert der.hi < 0


def entry(box, nu, s, h, m):
    X = peak.geometry(*box)
    col = peak.inverse(X, [ONE if i == 11 else ZERO for i in range(14)])
    read = lambda key: dot(peak.normal(X, key[:3]), col[key[-1]])
    chi = -(read("ARTT") + nu * read("UZPU")) * read("AJGA").reciprocal()
    assert chi.lo > 0
    assert (s.d[3] + nu * h.d[3]).hi < 0
    assert m.d[2].lo > 0
    return faces(box, nu, chi, m.v, True)


def lower(box, m):
    # At delta=0, take derivatives for increasing slacks, decreasing w
    # and increasing z. Slot zero is reused for the slack direction.
    v = [peak.Jet(a, d, (ZERO,) * 7) for a, d in zip(box, ((ZERO,) * 5, *E[1:]), strict=True)]
    X = peak.geometry(*v)
    dt = X["U"][0]
    q = [dt] * 14
    q[0] = X["A"][0]
    for i in range(1, 14):
        if i != 10:
            q[i] = peak.Jet(m if i == 11 else ZERO, mul(E[0], exact(1, 100)), (ZERO,) * 7)
    Y = peak.inverse(X, q)
    for key in ("ARTT", "AJGA", "UZPU"):
        p = dot(peak.normal(X, key[:3]), Y[key[-1]])
        assert (p.d[0] + p.d[4] - p.d[2]).lo > 0


def old(j):
    g = GROUPS[j]
    active = g[2]
    rad = P // (10**18 if j == 0 else 10**13 if active else 10**14)
    for x in prediction_cells(g):
        box, s, h, B, d = check(x, active, rad)
        k, k2, nu, slope = validate(box, s, h, B, d, active)
        X0 = peak.geometry(*box)
        e = cross(minus(X0["O"], X0["A"]), minus(X0["G"], X0["A"]))
        chi = -s.d[4] * (4 * X0["B"][1] * dot(e, e).sqrt()).reciprocal()
        if j == 0:
            boundary(box, s, h, nu, slope)
        X, Y = faces(box, nu, chi, critical=(j == 0))
        assert k2.lo > -24 * P and k2.hi < -3 * P
        assert k.lo * 10 > 2 * P and k.hi * 10 < 6 * P
        corner.mark(X, Y, k, k2, j < 6)
        lower(box, ZERO)
        yield box, k, k2, pairs(X, Y)


def new():
    r = segment(corner.L, corner.R, 10**6)
    x = corner.center(r)
    for i in (-1, 0):
        t = segment(i, i + 1, 1)
        # Predict in each half interval.
        rad = P // 10**19
        A, S, H, m, slope, T, det, k2 = corner.solve(
            tuple(restrict(v, t).polynomial() for v in x), restrict(r, t), rad
        )
        box = (*A[:2], A[3], restrict(r, t), A[2])
        nu = A[4] * 1000
        k = slope[3]
        assert T[0][0].hi < 0 and (T[0][0] * T[1][1] - T[0][1] * T[0][1]).lo > 0 and det.hi < 0
        assert -5 * P < k2.lo and k2.hi < -4 * P and nu.lo > 0
        assert 54 * P < k.lo * 100 and k.hi * 100 < 56 * P
        assert -74 * P < slope[2].lo * 100 and slope[2].hi * 100 < -72 * P
        X, Y = entry(box, nu, S, H, m)
        corner.mark(X, Y, k, k2, True)
        lower(box, m.v)
        yield box, k, k2, pairs(X, Y), A[4]


def endpoint(box, t):
    return tuple(restrict(a, t) for a in box)


def join(left, right):
    # Each image lies in the inner third of its cube. It suffices that
    # the root of the narrower cube lies in the larger one.
    assert (left[3] - right[3]).norm <= 10**4
    assert (left[4] - right[4]).norm <= 10**4
    for a, b in zip(left[:3], right[:3], strict=True):
        assert (a.polynomial() - b.polynomial()).norm * 2 < max(a.err, b.err), (a.c[0], b.c[0])


def span(j):
    last = None
    count = 0
    for box, k, _, n in old(j):
        if last:
            join(endpoint(last, ONE), endpoint(box, -ONE))
        else:
            first = box
            if j == 4:
                # Largest gain in w over the line in fan.
                assert (3 * restrict(k, exact(415, 10000))).lo > P
                assert (3 * restrict(k, exact(417, 10000))).hi < P
                t = segment(415, 417, 10000)
                r = restrict(box[3], t)
                gain = restrict(
                    box[2] - exact(845, 1000) - (box[3] + exact(4, 10)) * exact(3).reciprocal(), t
                )
                fourth.bounds("r at maximum", r, -38765501, -38765493, 10**8)
                fourth.bounds("gain over fan", gain, 5456189009, 5456189011, SCALE)
        count += n
        last = box

    print("group", GROUPS[j][:2], count, "face cells", flush=True)
    return endpoint(first, -ONE), endpoint(last, ONE), last


def crossover(B, A):
    # Both parameterizations use the same normalized variable on the
    # second half of the overlap. Enclose the zero of z.
    c = 2 * 63280997010797397 - 10**17
    d = 800
    lo, hi = exact(c - d, 10**17), exact(c + d, 10**17)
    assert restrict(B[4], lo).lo > 0 and restrict(B[4], hi).hi < 0
    t = segment(c - d, c + d, 10**17)
    y = endpoint(B, t)
    _, _, w, r, _ = y
    for i in range(3):
        assert (y[i] - restrict(A[i].polynomial(), t)).norm < A[i].err
    fourth.bounds("r at switch", r, -399869375202392, -399869375202391, 10**15)
    fourth.bounds("w at switch", w, 849288324303884, 849288324303885, 10**15)
    # The roots agree here. Re-evaluate the slope, mark drift and
    # curvature jump at the common point using the tighter r bracket.
    x = (*y[:4], ZERO)
    s, h = rows(x)
    _, J, dr = system(s, h, True)
    k, k2, _, _ = validate(x, s, h, J, dr, True)
    fourth.bounds("slope at switch", k, 549540808354, 549540808356, SCALE)
    X = peak.geometry(*x)
    speed, R, gamma = corner.mark(X, peak.inverse(X), k, k2, True, P // 10**9)
    fourth.bounds("first coefficient", speed, 172800709, 172800710, 10**8)
    fourth.bounds("realized r drift", R, 137566954, 137566957, 10**8)
    fourth.bounds("right quadratic coefficient", gamma, -22140866, -22140864, 10**6)
    # The full interval for the new second derivative is enough for the jump.
    return k2


def extend_left(b):
    # At r=-.4 continue the strict motion below f down to the fan bound.
    u, t, w, r, z = b
    m = corner.evaluate((u, t, z, w), r)[2].v
    fourth.bounds("z at -.4", z, 95050328, 95050329, SCALE)
    fourth.bounds("AORA at -.4", m, 211746038, 211746039, SCALE)
    assert (w - exact(9, 2000)).hi < exact(845, 1000).lo
    count = 0
    for i in range(9):
        dt = segment(i, i + 1, 2000)
        delta = peak.Jet(dt, E[0], (ZERO,) * 7)

        def const(a):
            return peak.Jet(a, (ZERO,) * 5, (ZERO,) * 7)

        X = peak.geometry(const(u), const(t), const(w) - delta, const(r), const(z) + delta)
        q = [delta * const(exact(1, 100))] * 14
        q[0], q[10] = const(ONE), const(ZERO)
        q[11] += const(m)
        q[7] += delta * 29
        Y = peak.inverse(X, q)
        for key in ("ARTT", "AJGA", "UZPU"):
            p = dot(peak.normal(X, key[:3]), Y[key[-1]])
            assert p.d[0].lo > 0

        def values(D):
            return {i: tuple(a.v for a in v) for i, v in D.items()}

        X, Y = values(X), values(Y)
        fourth.finish(X, Y)
        count += pairs(X, Y)
    print("left endpoint", count, "face cells to fan")


def full():
    groups = [span(j) for j in range(len(GROUPS))]
    for j in range(4):
        join(groups[j][1], groups[j + 1][0])
    # At the UZPU crossing use the uniqueness box in uzp.
    for box in (groups[4][1], groups[5][0]):
        for a, b in zip(box[:3], uzp.REGION[:3], strict=True):
            v = outward(a)
            assert b.lo < v.lo and v.hi < b.hi
    # At the fourth mark use the old root on its full interval.
    prior = fourth.root()
    k, k2 = fourth.derivatives(prior)
    assert k2.hi < 0 and k.lo * 10 > 2 * P and k.hi * 10 < 6 * P
    join(groups[5][1], endpoint(prior, -ONE))
    join(endpoint(prior, ONE), groups[6][0])
    left, right = list(new())
    for a, b in zip((*left[0], left[4]), (*right[0], right[4]), strict=True):
        assert (restrict(a.polynomial(), ONE) - restrict(b.polynomial(), -ONE)).norm < P // 10**20
    print("new branch", left[3] + right[3], "face cells")
    k2 = crossover(right[0], groups[0][2])
    fourth.bounds("jump", k2 - right[2], -177, -175, 10)
    b = endpoint(left[0], -ONE)
    fourth.bounds("w at -.4", b[2], 849216498994833, 849216498994834, 10**15)
    fourth.bounds("gain at -.4", b[2] - groups[0][0][2], 150629888, 150629889, 10**15)
    fourth.bounds("w at -.365", groups[6][1][2], 860500, 860700, 10**6)
    extend_left(b)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    full()
