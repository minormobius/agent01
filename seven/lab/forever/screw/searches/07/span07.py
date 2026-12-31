"""Leading separation coefficient along the shut-crease curve."""

import band
import fourth
import peak
import ratio
from arc07 import ONE, ZERO, P, exact, segment
from fourth import restrict
from neighbor import cross, dot, minus, mul
from sheet07 import Rate


def inputs(X, zero, interior):
    # g derivative at tau = g = 0. AJGA = h g in the interior.
    h = X["B"][1]
    m = [h] * 14
    m[0] = m[9] = m[10] = zero
    if interior:
        A = peak.solve(X["A"], peak.normal(X, "UOA"), peak.normal(X, "AJG"), zero, h, h)
        m[11] = dot(peak.normal(X, "AOR"), A)
    Y = peak.inverse(X, m)
    return [dot(peak.normal(X, k[:3]), Y[k[-1]]) - h for k in ("ARTT", "UZPU", "AJGA")]


def scale(X, branch, zero, S, H):
    # S and H are triples of partials u,w,z in the original geometry.
    interior = branch == "interior"
    nu = -S[0] * H[0].reciprocal() if branch != "free" else zero
    s, h, e = inputs(X, zero, interior)
    total = s + nu * h
    if not interior:
        line = minus(X["O"], X["A"])
        b = cross(line, minus(X["G"], X["A"]))
        Ez = 4 * X["B"][1] * dot(b, b).sqrt()
        chi = -(S[2] + nu * H[2]) * Ez.reciprocal()
        total += chi * e
    return (S[1] + nu * H[1]) * total.reciprocal()


def first(box, branch):
    tangent = ratio.tangent(box, branch)
    # Directions u,w,z and total r at the point.
    dirs = tuple(zip(fourth.E[0], fourth.E[2], fourth.E[4], tangent, strict=True))
    saved = peak.PAIRS
    peak.PAIRS = ((0, 3), (1, 3), (2, 3))
    try:
        x = [peak.Jet(a, d, (ZERO,) * 3) for a, d in zip(box, dirs, strict=True)]
        X = peak.geometry(*x)
        m = None
        if branch == "interior":
            a = X["A"]
            A = peak.solve(
                a, peak.normal(X, "UOA"), peak.normal(X, "AJG"), -a[0], a[1], a[1]
            )
            m = [a[1]] * 14
            m[0], m[11] = a[0], dot(peak.normal(X, "AOR"), A)
        V = peak.inverse(X, m)

        def grad(k):
            v = dot(peak.normal(X, k[:3]), V[k[-1]])
            return [Rate(v.d[i], v.dd[i]) for i in range(3)]

        S, H = grad("ARTT"), grad("UZPU")
        data = {k: tuple(Rate(a.v, a.d[3]) for a in v) for k, v in X.items()}
        return scale(data, branch, Rate(ZERO, ZERO), S, H)
    finally:
        peak.PAIRS = saved


def second(box):
    # Twice along the active curve, including the implicit acceleration.
    _, J, dr = band.system(*band.rows(box), True)
    tangent = (*mul(peak.solve(*J, *dr), -1), ONE, ZERO)
    saved = peak.PAIRS
    peak.PAIRS = ((0, 0),)
    try:

        def jet(a, d=ZERO, dd=ZERO):
            return peak.Jet(a, (d,), (dd,))

        zero = jet(ZERO)

        def rows(acc):
            values = [jet(*a) for a in zip(box, tangent, acc, strict=True)]
            x = [
                peak.Jet(v, tuple(jet(c) for c in d), (zero,))
                for v, d in zip(values, fourth.E, strict=True)
            ]
            X = peak.geometry(*x)
            V = peak.inverse(X)
            S, H = [dot(peak.normal(X, k[:3]), V[k[-1]]) for k in ("ARTT", "UZPU")]
            return {k: tuple(a.v for a in v) for k, v in X.items()}, S, H

        _, s, h = rows((ZERO,) * 5)
        acc = mul(peak.solve(*J, s.v.dd[0], s.d[1].dd[0], h.v.dd[0]), -1)
        X, s, h = rows((*acc, ZERO, ZERO))
        return scale(X, "active", zero, s.d[::2], h.d[::2])
    finally:
        peak.PAIRS = saved


def refine(b, t, rad):
    r = restrict(b[3], t).polynomial()
    x = tuple(restrict(a.polynomial(), t).polynomial() for a in b[:3])
    for _ in range(2):
        f, J, _ = band.system(*band.rows((*x, r, ZERO)), True)
        x = tuple(v.polynomial() for v in minus(x, peak.solve(*J, *f)))
    z = band.check((*x, r, ZERO), True, P // 10**rad)[0]
    for i in range(3):
        assert (restrict(b[i].polynomial(), t) - z[i]).norm < b[i].err
    return z


def minimum(box, d):
    # Remove the two outer pieces by D' alone. In the middle
    # repeat the contraction with radius 10^-20 and bound D''.
    assert restrict(d, segment(-100, 34, 100)).hi < 0
    assert restrict(d, segment(88, 100, 100)).lo > 0
    x = refine(box, segment(34, 88, 100), 20)
    v = second(x)
    fourth.bounds("second derivative", v.dd[0], 780, 793, 1)
    assert restrict(v.d[0], exact(4403, 10**5)).hi < 0
    assert restrict(v.d[0], exact(4408, 10**5)).lo > 0
    arc = segment(4403, 4408, 10**5)
    fourth.bounds("minimizer", restrict(x[3], arc), -391094528, -391094524, 10**9)
    fourth.bounds("minimum", restrict(v.v, arc), 1497797111, 1497797112, 10**9)


def full():
    count = 0
    checked = set()
    for box, branch in ratio.cells():
        d = first(box, branch)
        r = box[3]
        if branch == "active" and r.lo == -3915 * P // 10**4:
            assert r.hi == -391 * P // 1000
            minimum(box, d.d)
            checked.add("critical")
        elif branch == "active" and r.hi <= -3915 * P // 10**4:
            assert d.d.hi < 0
        else:
            assert branch != "active" or r.lo >= -391 * P // 1000
            assert d.d.lo > 0
        if r.hi == -365 * P // 1000:
            fourth.bounds("right endpoint", restrict(d.v, ONE), 1609, 1610, 1000)
            checked.add("right")
        if r.lo == -4 * P // 10:
            fourth.bounds("left endpoint", restrict(d.v, -ONE), 1540, 1541, 1000)
            checked.add("left")
        count += 1
        if count % 10 == 0:
            print(count, "cells", flush=True)
    assert count == 62 and checked == {"critical", "right", "left"}
    print("D and derivative signs checked on all", count, "cells")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    full()
