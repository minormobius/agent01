"""Distance versus time ratio on the selected shut links. Run python3 -BS."""

from itertools import combinations_with_replacement

import fourth
import optimum
import peak
from arc07 import ONE, ZERO, exact
from neighbor import dot

# Independent inputs u,t,z,w,r,tau,g. The last one measures distance/s.
PAIRS = tuple(combinations_with_replacement(range(7), 2))
INDEX = {pair: k for k, pair in enumerate(PAIRS)}
E = tuple(tuple(ONE if j == i else ZERO for j in range(7)) for i in range(7))


def rows(box, interior):
    saved = peak.PAIRS
    peak.PAIRS = PAIRS
    try:
        u, t, w, r, z = box
        u, t, z, w, r, tau, g = [
            peak.Jet(x, d, (ZERO,) * len(PAIRS))
            for x, d in zip((u, t, z, w, r, ZERO, ZERO), E, strict=True)
        ]
        X = peak.geometry(u, t, w, r, z)
        a = X["A"]
        one, zero = a[:2]
        h = X["B"][1]
        p = h * g * (1 - tau).reciprocal()
        n = peak.normal(X, "UZP")
        art = peak.normal(X, "ART")
        beta = dot(n, peak.normal(X, "UBC"))
        m = [p] * 14
        m[0], m[4], m[9], m[10] = one, zero, zero, zero
        if interior:
            A = peak.solve(a, peak.normal(X, "UOA"), peak.normal(X, "AJG"), -one, p, p)
            m[11] = dot(peak.normal(X, "AOR"), A)
        V = peak.inverse(X, m)
        G = peak.inverse(X, [one if i == 4 else zero for i in range(14)])
        k = (tau * dot(n, V["C"]) + h * g) * (1 - tau * dot(n, G["C"])).reciprocal()
        S = dot(art, V["T"]) + k * dot(art, G["T"]) - p
        H = dot(n, V["U"]) + k * dot(n, G["U"]) - p
        A = dot(peak.normal(X, "AJG"), V["A"]) - p
        return S, (H, H - beta * tau * (1 - tau).reciprocal()), A
    finally:
        peak.PAIRS = saved


def derivatives(S, H, A, branch):
    active = branch != "free"
    boundary = branch != "interior"
    # At tau=g=0, E=0 identically along z=0. The multiplier
    # on E here gives stationarity in the original z variable.
    nu = -S.d[0] * H.d[0].reciprocal() if active else ZERO
    chi = -(S.d[2] + nu * H.d[2]) * A.d[2].reciprocal() if boundary else ZERO
    if boundary:
        assert A.d[2].lo > 0 and chi.lo > 0
    constraints = ([H] if active else []) + ([A] if boundary else [])

    def first(i):
        return S.d[i] + nu * H.d[i] + chi * A.d[i]

    def second(i, j):
        k = INDEX[min(i, j), max(i, j)]
        return S.dd[k] + nu * H.dd[k] + chi * A.dd[k]

    M = [
        [second(i, j) for j in range(3)] + [row.d[i] for row in constraints]
        for i in range(3)
    ]
    M.extend([*row.d[:3], *([ZERO] * len(constraints))] for row in constraints)
    assert max(first(i).hi for i in (3, 5, 6)) < 0
    neg = -first(3).reciprocal()

    def tangent(j):
        v = list(E[j])
        v[3] = first(j) * neg
        rhs = [-second(i, j) - second(i, 3) * v[3] for i in range(3)]
        rhs.extend(-row.d[j] - row.d[3] * v[3] for row in constraints)
        v[:3] = optimum.solve(M, rhs)[:3]
        return v

    def form(a, b):
        return neg * sum(
            (second(i, j) * a[i] * b[j] for i in range(7) for j in range(7)), ZERO
        )

    r, t, g = [tangent(j) for j in (4, 5, 6)]
    D = -g[3].reciprocal()
    L = -t[3].reciprocal()
    return {
        "D": D,
        "L": L,
        "Dr": form(r, g) * D * D,
        "Lr": form(r, t) * L * L,
        "gg": form(g, g),
        "tg": form(t, g),
        "rr": form(r, r),
    }


# Lower endpoints. D in billionths, Gamma and join data in millionths.
COEFFICIENTS = {
    "T": (1540991983, (1475030, -1810944)),
    "U": (1508541967, (1760357, 1884280)),
    "mid": (1498130258, (1462155,)),
    "ref": (1573538014, (2219063,)),
}
# Drift at zero ratio, crossing at unit opening.
SWITCH = {"T": (-491954, 3059981), "U": (-144307, 1139973)}


def bound(name, x, k, scale=10**6):
    fourth.bounds(name, x, k, k + 1, scale)


def full():
    assert peak.KEYS[9:12] == ["gap", "strain", "AORA"]
    for name, box, branches in optimum.roots():
        if name in ("U", "mid"):
            box = optimum.tight(box, name == "U")
        jets = [[], []]
        d0, coeffs = COEFFICIENTS[name]
        for branch, k in zip(branches, coeffs, strict=True):
            S, HH, A = rows(box, branch == "interior")
            for sigma, H in enumerate(HH):
                j = derivatives(S, H, A, branch)
                jets[sigma].append(j)
                if sigma == 0:
                    D = j["D"]
                    bound(name + " leading", D, d0, 10**9)
                    bound(
                        name + " " + branch + " quadratic",
                        D * D * D * j["gg"] * exact(1, 2),
                        k,
                    )
        if len(branches) < 2:
            continue
        for sigma, (a, b) in enumerate(jets):
            jump = b["rr"] - a["rr"]

            dg, dt = (
                (a[key + "r"] - b[key + "r"]) * (jump * a[key]).reciprocal()
                for key in ("D", "L")
            )
            bound(name + " gap drift", dg, SWITCH[name][0])
            assert (dt - dg).hi < 0 if sigma == 0 else (dt - dg).lo > 0
            if sigma == 1:
                bound(
                    name + " crossing",
                    a["L"] * dg * (dg - dt).reciprocal(),
                    SWITCH[name][1],
                )
                if name == "U":
                    bound("advantage factor", a["D"] * jump * exact(1, 2), 5950902)
            # Both jumps follow from the same moving interface.
            for key, y in (
                ("gg", dg * a["D"].reciprocal()),
                ("tg", dt * a["L"].reciprocal()),
            ):
                residual = b[key] - a[key] - jump * dg * a["D"].reciprocal() * y
                assert residual.lo <= 0 <= residual.hi


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    full()
