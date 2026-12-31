"""Individual gaps in geometric stacks at the optimal displacement ratio."""

import clocklimit
import fourth
import peak
import ratio
import uzp
from arc07 import ONE, ZERO, P
from neighbor import dot
from sheet07 import Rate

# ARTT, the output, gets index 0 and weight one.
LITERAL = [0] + [k for k in range(1, 14) if k not in (4, 9, 10)]


def check(box, active=False):
    X = peak.geometry(*box)
    H, A = (clocklimit.normal(X, f) for f in ("UZP", "ART"))
    c = {0: ONE}
    alpha = {0: ZERO}
    for j in range(1, 14):
        col = peak.inverse(X, [ONE if k == j else ZERO for k in range(14)])
        c[j] = -dot(A, col["T"])
        alpha[j] = dot(H, col["C"])
        assert c[j].lo > 0
    # The ninth column only affects E and its descendants.
    assert alpha[9].norm == 0
    m = alpha[1] * c[1].reciprocal()
    gamma = alpha[4]
    a = gamma - c[4] * m
    assert m.hi < 0 and (a - 1).lo > 0
    if not active:
        assert gamma.hi < 0
    assert (-ONE - c[4] * m).lo > 0
    b = {i: alpha[i] - m * c[i] for i in LITERAL if i != 1}
    assert all(x.lo > 0 for x in b.values())
    D = c[4] + sum((c[i] for i in LITERAL), ZERO)
    E = sum(b.values(), ZERO)
    beta = c[4] * (a - 1 + E) * D.reciprocal()
    assert beta.lo > 0
    # At delta=0 both x coordinates controlling AJGA are F/D.
    V = peak.inverse(X)
    gaps = []
    for sigma in (1,) if active else (0, 1):
        Y, e = clocklimit.velocities(X, V, sigma * ONE, ZERO, ZERO, ZERO)
        F = clocklimit.outputs(X, Y, e, ZERO)[0]
        p = F * D.reciprocal()
        assert p.lo > 0 and clocklimit.outputs(X, Y, e, p)[1].lo > 0
        gaps.append(p * X["B"][1].reciprocal())
    return m, gamma, a, beta, *gaps


def drift(box):
    tangent = ratio.tangent(box, "free")
    X = peak.geometry(*(Rate(v, d) for v, d in zip(box, tangent, strict=True)))
    H, A = (clocklimit.normal(X, f) for f in ("UZP", "ART"))

    def col(which):
        V = peak.inverse(
            X, [Rate(ONE if k in which else ZERO, ZERO) for k in range(14)]
        )
        return -dot(A, V["T"]), dot(H, V["C"])

    c1, alpha1 = col((1,))
    c4, gamma = col((4,))
    mass, moment = col(LITERAL[1:] + [4])
    m = alpha1 * c1.reciprocal()
    a = gamma - c4 * m
    beta = c4 * ((moment - 1) * (1 + mass).reciprocal() - m)
    dirs = [
        (ONE if i == 2 else ZERO, d, ZERO, ZERO, ZERO) for i, d in enumerate(tangent)
    ]
    s, _ = uzp.rows(box, dirs)
    minus_sw = -Rate(s.d[0], s.dd[1])
    L = minus_sw * (c4 * dot(H, peak.inverse(X)["C"])).reciprocal()
    # Sum of literal columns and column four gives beta
    # independently of the single-column calculation.
    return a, beta, beta * L * L


def cyclic():
    # Check the density formula on every nonempty binary word of
    # length <= 12, using rho=1/10. Scale by the common denominator
    # (10**n-1)/10 to make all costs integers.
    count = 0
    for n in range(1, 13):
        minimum = {}
        for mask in range(1, 2**n):
            positions = [i for i in range(n) if mask & (1 << i)]
            k = len(positions)
            worst = max(
                sum(10 ** (n - 1 - (j - i - 1) % n) for j in positions)
                for i in positions
            )
            minimum[k] = min(minimum.get(k, worst), worst)
            count += 1
        for k in range(1, n + 1):
            assert minimum[k] == sum(10 ** (n - j * n // k) for j in range(1, k + 1))
    assert count == 8178
    print(count, "cyclic schedules checked")


def full():
    assert peak.KEYS[1] == "UOAU" and peak.KEYS[4] == "UZPZ"
    cyclic()
    found = False
    for j, box in enumerate(clocklimit.cells(), 1):
        m, gamma, a, beta, g0, g1 = check(box)
        ar, br, gr = drift(box)
        assert (ar.v - a).lo <= 0 <= (ar.v - a).hi
        assert (br.v - beta).lo <= 0 <= (br.v - beta).hi
        assert 204 * P < 100 * a.lo and 100 * a.hi < 218 * P
        assert 125 * P < 100 * beta.lo and 100 * beta.hi < 137 * P
        assert min(ar.d.lo, br.d.lo, gr.d.lo) > 0, (j, gr.d.lo / P)
        assert g0.hi * 100 < 122 * P and g1.hi < g0.lo
        if j % 5 == 0:
            print(j, "cells", flush=True)
        r = -372359000000
        if box[3].lo * fourth.SCALE <= r * P <= box[3].hi * fourth.SCALE:
            assert box[3].lo * fourth.SCALE == fourth.LEFT * P
            for label, x, lo in (
                ("m", m, -209565589),
                ("gamma", gamma, -7769797617),
                ("a", a, 21263122034),
                ("beta", beta, 13230081758),
                ("relative", gr.v, 716683813050),
                ("free", gr.v * g0, 835380888950),
                ("unit", gr.v * g1, 718244923082),
            ):
                fourth.bounds(label, fourth.part(x, r, r), lo, lo + 1, 10**10)
            found = True
    assert found and j == 26
    print(j, "cells, all signs strict, three positive derivatives")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    full()
