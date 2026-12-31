"""Second derivatives of the exact time ratio envelope. Run with python3 -BS."""

from itertools import combinations_with_replacement

import band
import bridge
import corner
import fourth
import peak
import uzp
from arc07 import ONE, ZERO, Arc, N, P, exact, segment
from fourth import restrict
from neighbor import dot

# Coordinates u, t, z, w, r, tau. Keep the whole symmetric Hessian.
PAIRS = tuple(combinations_with_replacement(range(6), 2))
INDEX = {ij: j for j, ij in enumerate(PAIRS)}
E = tuple(tuple(ONE if i == j else ZERO for i in range(6)) for j in range(6))


def rows(box):
    """AJGA and the Z comparison at equality. Return both H rows."""
    saved = peak.PAIRS
    peak.PAIRS = PAIRS
    try:
        u, t, w, r, z = box
        u, t, z, w, r, tau = [
            peak.Jet(v, d, (ZERO,) * len(PAIRS))
            for v, d in zip((u, t, z, w, r, ZERO), E, strict=True)
        ]
        X = peak.geometry(u, t, w, r, z)
        a = X["A"]
        one, zero = a[:2]
        art = peak.normal(X, "ART")
        n = peak.normal(X, "UZP")
        beta = dot(n, peak.normal(X, "UBC"))
        A = peak.solve(
            a, peak.normal(X, "UOA"), peak.normal(X, "AJG"), -one, zero, zero
        )
        m = dot(peak.normal(X, "AOR"), A)
        q = [zero] * 14
        q[0], q[11] = one, m
        V = peak.inverse(X, q)
        G = peak.inverse(X, [one if j == 4 else zero for j in range(14)])
        k = tau * dot(n, V["C"]) * (1 - tau * dot(n, G["C"])).reciprocal()
        S = dot(art, V["T"]) + dot(art, G["T"]) * k
        H = dot(n, V["U"]) + dot(n, G["U"]) * k
        return S, (H, H - beta * tau * (1 - tau).reciprocal())
    finally:
        peak.PAIRS = saved


def solve(M, b):
    """Interval pivoting. Every chosen pivot must exclude zero."""
    rows = [list(v) + [x] for v, x in zip(M, b, strict=True)]
    for i in range(len(rows)):
        j = max(range(i, len(rows)), key=lambda j: abs(rows[j][i].c[0]))
        rows[i], rows[j] = rows[j], rows[i]
        inv = rows[i][i].reciprocal()
        for k in range(i + 1, len(rows)):
            f = rows[k][i] * inv
            for j in range(i + 1, len(rows) + 1):
                rows[k][j] -= f * rows[i][j]
    x = []
    for i in reversed(range(len(rows))):
        entry = rows[i][-1] - sum(
            (k * v for k, v in zip(rows[i][i + 1 : -1], x, strict=True)), ZERO
        )
        x.insert(0, entry * rows[i][i].reciprocal())
    return x


def derivatives(S, H, branch):
    active = branch != "free"
    nu = -S.d[0] * H.d[0].reciprocal() if active else ZERO
    indices = range(3 if branch == "interior" else 2)

    def first(i):
        return S.d[i] + nu * H.d[i]

    def second(i, j):
        k = INDEX[min(i, j), max(i, j)]
        return S.dd[k] + nu * H.dd[k]

    M = [[second(i, j) for j in indices] for i in indices]
    if active:
        for i in indices:
            M[i].append(H.d[i])
        M.append([H.d[j] for j in indices] + [ZERO])
    assert first(3).hi < 0 and first(5).hi < 0
    neg = -first(3).reciprocal()

    def tangent(j):
        w = first(j) * neg
        v = list(E[j])
        v[3] = w
        b = [-second(i, j) - second(i, 3) * w for i in indices]
        if active:
            b.append(-H.d[j] - H.d[3] * w)
        x = solve(M, b)
        for i in indices:
            v[i] = x[i]
        return v

    r, t = tangent(4), tangent(5)

    def form(a, b):
        return neg * sum(
            (second(i, j) * a[i] * b[j] for i in range(6) for j in range(6)), ZERO
        )

    lam = -t[3].reciprocal()
    slope = form(r, t) * lam * lam
    gamma = form(t, t) * lam * lam * lam * exact(1, 2)
    return lam, slope, gamma, form(r, r)


def cut(box, t):
    return tuple(restrict(v, t) for v in box)


def roots():
    # At T use band.crossover's bracket in the second half-cell.
    r = segment(corner.L, corner.R, 10**6)
    t = segment(0, 1, 1)
    A = corner.solve(
        tuple(restrict(v, t).polynomial() for v in corner.center(r)),
        restrict(r, t),
        P // 10**19,
    )[0]
    c = 2 * 63280997010797397 - 10**17
    T = cut((*A[:2], A[3], restrict(r, t), A[2]), segment(c - 800, c + 800, 10**17))
    yield "T", (*T[:4], ZERO), ("interior", "active")
    B = uzp.root(False)[0]
    x = (bridge.RU - B[3].c[0]) * P // B[3].c[1]
    rad = bridge.UNIT_R * P // B[3].c[1] + 2
    assert abs(x) + rad <= P
    yield "U", cut(B, Arc((x,) + (0,) * (N - 1), rad)), ("active", "free")
    ref = fourth.root()
    assert ref[3].c[0] + ref[3].c[1] * 928 // 1000 == -372359 * P // 10**6
    yield "ref", cut(ref, exact(928, 1000)), ("free",)
    g = band.GROUPS[3]
    x = next(band.prediction_cells(g))
    B = band.check(x, True, P // 10**13)[0]
    assert B[3].err == 0 and B[3].lo == -392 * P // 1000
    yield "mid", cut(B, -ONE), ("active",)


def pt(v):
    return Arc((v.c[0],) + (0,) * (N - 1))


def rect(v):
    return Arc(pt(v).c, v.hi - v.c[0])


def tight(box, is_u):
    # Mean-value enclosure of a known root. Use independent intervals
    # when evaluating the Jacobian over the segment to the root.
    assert peak.PAIRS == ((0, 0), (0, 1), (1, 1), (0, 2), (1, 2), (0, 3), (1, 3))
    x = tuple(map(rect, box))
    if not is_u:
        x = (*x[:3], exact(-392, 1000), ZERO)
    for _ in range(2):
        c = tuple(map(pt, x))
        s, h = uzp.rows(c)
        v = [s.v, h.v, s.d[1]]
        if is_u:
            v.append(s.d[0])
        s, h = uzp.rows(x)
        A = [s.d[:4], h.d[:4], tuple(s.dd[i] for i in (1, 2, 4, 6))]
        if is_u:
            A.append(tuple(s.dd[i] for i in (0, 1, 3, 5)))
        else:
            A.append((ZERO, ZERO, ZERO, ONE))
            assert x[3].err == 0
            v.append(ZERO)
        x = (*[rect(a - b) for a, b in zip(c, solve(A, v))], ZERO)
        if not is_u:
            x = (*x[:3], exact(-392, 1000), ZERO)
    return x


# Lower endpoints in millionths. Columns in each row are the
# coefficients on consecutive analytic continuations in increasing r.
GAMMA = {
    "T": ((-118858025, -283880057), (-72523829, -93692061)),
    "U": ((-138036488, -106122496), (-125310875, -106122496)),
    "mid": ((-171292480,), (-112447749,)),
    "ref": ((-106135306,), (-106135306,)),
}
# Displacement of the two switches and of the unit-rate extremum.
DRIFT = {"T": (-1407824, 595877, 59844), "U": (-1038508, 805263, 617509)}


def bound(name, x, k):
    fourth.bounds(name, x, k, k + 1, 10**6)


def full():
    for name, box, branches in roots():
        if name in ("U", "mid"):
            box = tight(box, name == "U")
        S, HH = rows(box)
        for sigma, H in enumerate(HH):
            label = name + " " + str(sigma)
            jets = [derivatives(S, H, b) for b in branches]
            for b, jet, k in zip(branches, jets, GAMMA[name][sigma], strict=True):
                bound(label + " " + b + " quadratic", jet[2], k)
            if len(jets) < 2:
                continue
            (lam, left, g, f), (_, right, G, F) = jets
            inv = (lam * (F - f)).reciprocal()
            bound(label + " switch", (left - right) * inv, DRIFT[name][sigma])
            if sigma == 1:
                bound(label + " extremum", left * inv, DRIFT[name][2])
                if name == "U":
                    bound("gain at U", G - g, 19188379)
            # Independent identity from the rank-one Hessian jump.
            residual = 2 * (G - g) * lam * (F - f) - (right - left) * (right - left)
            assert residual.lo <= 0 <= residual.hi
            print(label, "checked Hessian jump", flush=True)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    full()
