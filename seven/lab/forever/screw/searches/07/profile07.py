"""Shut hinge, active arc. Two affine bounds for successive clearances."""

from unittest.mock import patch

import band
import clocklimit as cl
import fourth
import hingeclock
import peak
import ratio
import unitstep
from arc07 import ONE, ZERO, P, exact, segment
from neighbor import dot
from sheet07 import Rate


def base(X, V, p, s, i, v):
    zero = 0 * p
    Y, e = cl.velocities(X, V, zero, s, i, v)
    row = {k: p - cl.bonus(X, Y, k) for k in cl.CORNERS}
    row["gap"] = zero
    W = hingeclock.quadratic(X, Y, row, e)

    def at(k):
        return dot(cl.normal(X, k[:3]), W[k[3]]) + cl.bonus(X, Y, k)

    # p in the eleven inputs, output U, C, AJGA and ARTT.
    return at("UZPU"), dot(cl.normal(X, "UZP"), W["C"]), at("AJGA"), at("ARTT")


def column(X, k):
    one = X["A"][0]
    v = peak.inverse(X, [one if i == k else one * 0 for i in range(14)])
    H = cl.normal(X, "UZP")
    return (
        -dot(H, v["U"]),
        dot(H, v["C"]),
        -dot(cl.normal(X, "AJG"), v["A"]),
        -dot(cl.normal(X, "ART"), v["T"]),
    )


def derivative(box):
    # Run the same two solves with value / derivative pairs. Temporarily
    # lift the constants of the existing solvers to the same arithmetic.
    tangent = ratio.tangent(box, "active")
    X = peak.geometry(*(Rate(x, d) for x, d in zip(box, tangent, strict=True)))
    one, zero = Rate(ONE, ZERO), Rate(ZERO, ZERO)
    with (
        patch.multiple(cl, ONE=one, ZERO=zero),
        patch.multiple(
            hingeclock, ONE=one, ZERO=zero, exact=lambda x, y: Rate(exact(x, y), ZERO)
        ),
    ):
        F, _, J, _ = base(X, peak.inverse(X), zero, zero, zero, zero)
    c, _, j, _ = column(X, 11)
    return c, F - c * J * j.reciprocal()


def signs(*terms):
    assert all(x.lo > 0 for x in terms), [
        (i, x.lo / P, x.hi / P) for i, x in enumerate(terms) if x.lo <= 0
    ]


def check(box):
    X = peak.geometry(*box)
    V = peak.inverse(X)
    c, alpha, j, d = {}, {}, {}, {}
    for i in (1, 2, 3, 4, 5, 6, 8, 11):
        c[i], alpha[i], j[i], d[i] = column(X, i)
    F, B, J, A = base(X, V, ZERO, ZERO, ZERO, ZERO)
    u, v, w, a = base(X, V, ONE, ZERO, ZERO, ZERO)
    D, E, L, R = 1 + F - u, v - B - 1, 1 + J - w, 1 + A - a
    for x in (
        D - 1 - sum(c.values(), ZERO),
        E + 1 - sum(alpha.values(), ZERO),
        L - 1 - j[3] - j[11],
    ):
        assert x.lo <= 0 <= x.hi
    assert c[8].norm == 0
    C, G, H = c[11], alpha[11], j[11]
    m = alpha[1] * c[1].reciprocal()
    k = (m * C - G) * H.reciprocal()
    rho = alpha[4] - c[4] * m
    M = E - m * D + k * L
    K = B + m * F - k * J
    signs(*[c[i] for i in (1, 2, 4, 5, 6)], j[3], H, -G, -m, k, rho - 1, M)
    signs(*[alpha[i] - m * c[i] for i in (2, 5, 6, 8)], alpha[3] - m * c[3] + k * j[3])
    if C.lo <= 0:
        signs(c[3] - C * j[3] * H.reciprocal())
    if C.hi >= 0:
        signs(c[3], C * alpha[3] - G * c[3], C * E - G * D)
    fs, bs, _, _ = base(X, V, ZERO, ONE, ZERO, ZERO)
    signs(F - fs, bs - B + m * (fs - F))
    for i, v in [(ONE, ZERO), (ZERO, ONE)]:
        signs(base(X, V, ZERO, ZERO, i, v)[1] - B)
    # Check AJGA capacity, ARTT even at maximal AORA spend,
    # and the slope and intercept of both choices for the step bound.
    upper = exact(30, 100)
    signs(J - L * upper, L, D - C * L * H.reciprocal(), D, F, alpha[4] * D - c[4] * E)
    for cost, possible in ((ZERO, C.hi >= 0), (C, C.lo <= 0)):
        mu = D - cost * L * H.reciprocal()
        f = F - cost * J * H.reciprocal()
        if possible:
            signs(f, upper * mu - f)
    for p in (ZERO, upper):
        for y in (ZERO, (J - L * p) * H.reciprocal()):
            signs(
                A - R * p - d[11] * y - d[1] * (F - D * p - C * y) * c[1].reciprocal()
            )
    return {
        "C": C,
        "G": G,
        "H": H,
        "F": F,
        "B": B,
        "J": J,
        "D": D,
        "E": E,
        "L": L,
        "c4": c[4],
        "gamma": alpha[4],
        "rho": rho,
        "M": M,
        "K": K,
        "m": m,
        "k": k,
        "spare": F - C * J * H.reciprocal(),
    }


def root(box, values, which):
    x = values[which]
    rate = derivative(box)[int(which == "spare")]
    assert (rate.v - x).lo <= 0 <= (rate.v - x).hi
    sign = 1 if which == "C" else -1
    signs(sign * rate.d)

    def part(y, i):
        return fourth.restrict(y, segment(i, i, 10**12))

    lo, hi = -(10**12), 10**12
    while hi - lo > 1:
        mid = (lo + hi) // 2
        y = sign * part(x, mid)
        if y.lo > 0:
            hi = mid
        elif y.hi < 0:
            lo = mid
        else:
            break
    signs(-sign * part(x, lo), sign * part(x, hi))
    return segment(lo, hi, 10**12)


def narrow(box, which):
    # Repeat band.check on a small interval inside a proved broad cell.
    r0 = box[3]
    assert r0.err == 0 and not any(r0.c[2:]) and r0.c[1] > 0
    if which == "point":
        r, t = exact(-392, 1000), -ONE
        assert r0.lo == r.lo
    else:
        r = segment(
            *{
                "C": (-395085685647, -395085685646),
                "spare": (-389831143976, -389831143856),
            }[which],
            10**12,
        )
        t = (r - exact(r0.c[0], P)) * exact(r0.c[1], P).reciprocal()
        assert t.norm < P
    small = band.check((*band.predictor(r, True), r, ZERO), True, P // 10**21)[0]
    for s, x in zip(small[:3], box[:3], strict=True):
        assert (s - fourth.restrict(x.polynomial(), t)).norm < x.err
    return small


def report(broad, which):
    box = narrow(broad, which)
    values = check(box)
    t = ZERO if which == "point" else root(box, values, which)
    v = {k: fourth.restrict(x, t) for k, x in values.items()}
    sharp = tuple(fourth.restrict(x, t) for x in box)
    lam = ratio.coefficients(sharp, "active")[2][0].v
    h = exact(3, 4).sqrt()
    F, D, B, E, K, J, L, H, C, G, c4, gamma = (
        v[k] for k in ["F", "D", "B", "E", "K", "J", "L", "H", "C", "G", "c4", "gamma"]
    )

    def bound(k, x, lo, scale=10**10):
        fourth.bounds(k, x, lo, lo + 1, scale)

    if which == "point":
        p = F * D.reciprocal()
        m2 = G * C.reciprocal()
        gain = c4 * (B + E * p - K) * lam * lam * (h * D).reciprocal()
        bound("a1", v["rho"], 10611744948)
        bound("a2", gamma - c4 * m2, 24888701863)
        bound("M1", v["M"], 34786324317)
        bound("M2", E - m2 * D, 115656720410)
        bound("mean", p * h.reciprocal(), 1519106726)
        bound(
            "switch",
            v["spare"] * ((D - C * L * H.reciprocal()) * h).reciprocal(),
            621266990,
        )
        bound("gain", gain, 135152384952)
        bound("relative", gain * h * p.reciprocal(), 889683276171)
    else:
        speed = fourth.restrict(derivative(box)[int(which == "spare")].d, t)
        if which == "C":
            bound("first", sharp[3], -395085685646504, 10**15)
            bound("shift", -lam * lam * c4 * G * speed.reciprocal(), 3459583162)
            jump = speed * (J - L * F * D.reciprocal()) * (D * H * h).reciprocal()
            bound("first jump", jump, 276412955306)
            bound(
                "exception",
                -lam
                * lam
                * c4
                * G
                * (J - L * F * D.reciprocal())
                * (D * H * h).reciprocal(),
                95627360602,
            )
        else:
            bound("second", sharp[3], -389831143897646, 10**15)
            jump = (
                -lam
                * lam
                * c4
                * (G * C.reciprocal() - v["m"])
                * speed
                * (D * h).reciprocal()
            )
            fourth.bounds("second jump", jump, -126254810, -126254808, 10**5)


def full():
    seen = []
    for i, box in enumerate(unitstep.cells(), 1):
        v = check(box)
        for which in ("C", "spare"):
            if v[which].lo <= 0 <= v[which].hi:
                root(box, v, which)
                report(box, which)
                seen.append(which)
        if box[3].lo == -392 * P // 1000:
            report(box, "point")
            seen.append("point")
        if i % 5 == 0:
            print(i, "cells", flush=True)
    assert i == 35 and seen == ["C", "point", "spare"]
    print(i, "active cells. All signs and both changes checked.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    full()
