"""Fourchain finite contact. All bounds use the full original coordinate box."""

from sys import argv
import numpy as np
from station import original, parts, psi, bar, mu, stress, balls, M, newton, certify, pos, interval
from back import motion
from coeff import slopes
from vec import R, h, a, b, frame, cell, common, dot, det, add, sub, cross, mul, norm2


def positive(S):
    # Congruence with floating-point proposals, followed by a proof with Arb.
    L = np.linalg.cholesky(np.array(S.mid().tolist(), float))
    P = M(np.linalg.inv(L).tolist())
    B = P * S * P.transpose()
    for i, row in enumerate(B.tolist()):
        assert row[i] > sum(abs(t) for j, t in enumerate(row) if j != i)


def shape(Y):
    U, A, B, C, D, Omark = Y
    return dot(sub(A, U), sub(C, U)), dot(sub(B, U), sub(Omark, U))


def global_test(Y, x):
    pad = R(".0031")
    big = [tuple(t + R(0, pad) for t in p) for p in Y]
    r, w = shape(Y)
    z = (r - R(".25")) * 4 / 3
    g = 2 * pad / h
    assert R("-.4") < r + R(0, h * h * 2 * g * ((1 - z * z).sqrt() + g)) < R("-.365")
    assert R(".860") < w + R(0, 2 * pad * ((2 - 2 * w).sqrt() + pad)) < R(".867")
    A, B, C, D, Omark = [sub(t, big[0]) for t in big[1:]]
    assert min(det(A, B, C).lower(), det(A, B, Omark).lower(), det(B, C, D).lower()) > 0
    E = bar(big[:5])
    H = psi(big[:5])[2]
    positive(mu(x) + (stress(x) - H) * x[27] + E.transpose() * E * R(".1"))


def actual(Y, x, fixed):
    X = pos(Y[:5], x)
    v = parts(x)
    W = M(bar(X).tolist() + balls(x).tolist())
    positive(W * W.transpose())
    A, B, C, D = [sub(z, X[0]) for z in X[1:]]
    e = sub(Y[5], X[0])
    r, w = shape(Y)
    va = sub(v[1], v[0])
    al = dot(Y[5], va) - dot(v[0], A) if not fixed else None
    if fixed:
        radial = sub(e, mul(A, dot(e, A)))
    else:
        t0 = sub(Y[5], mul(a, R(".5")))
        t1 = sub(mul(add(v[0], v[1]), -R(".5")), mul(A, al))
        radial = add(t0, mul(t1, x[27]))
        d = (2 * dot(t0, t1) + x[27] * norm2(t1)) / (norm2(radial).sqrt() + h)
        assert al * al + d * d < R(".9")
    o = add(mul(A, R(".5")), mul(radial, h / norm2(radial).sqrt()))
    wa = dot(B, o)
    ra = dot(A, C) if fixed else r + x[27] * (dot(va, C) + dot(a, sub(v[3], v[0])))
    assert R("-.37258") < ra < R("-.37230") and R(".860") < wa < R(".867")
    axes = [A, mul(sub(B, mul(A, R(".5"))), 1 / h), mul(cross(A, B), 1 / h)]
    P = mul(sub(B, mul(C, R(".5"))), -4 * dot(axes[2], C) / 3)
    p, q, t = dot(v[3], P), dot(v[3], cross(B, C)), dot(v[4], cross(sub(D, B), sub(C, B)))
    assert p > R(".19") and q > R(".49") and t < R("-.59")
    vloc = [tuple(dot(axis, d) for axis in axes) for d in v]
    slopes(vloc[0])
    motion(ra, wa, vloc)
    if fixed:
        assert ra < R("-.37256") and R(".86505") < wa < R(".86507")
        assert p > R(".2") and q > R(".5") and t < R("-.6")
        assert norm2(sub(o, e)).sqrt() < R(".00283")
        print("C against P1 and N, D against M (units 1e-6)", *[interval(t, 6) for t in [p, q, t]])


def radial(w):
    r = cell("-.37258", "-.37230")
    o, c, _, _ = frame(w, r)
    _, y, z = o
    n = cross(a, o)
    m = sub(a, mul(o, R(".5")))
    s = R(".42")
    assert dot(m, b) > 0 and dot(n, b) < 0 and dot(m, c) < -R(".6")
    assert -R(".17") < dot(n, c) < 0 and dot(o, c) > R(".5")
    assert y > R(".36") * z and z > R(".36") * y and R("1.5") > y * s + z * R(".13")
    assert r + R(".32") * (c[1] + z * c[2] / y) < 0 and r + s * c[1] + R(".03") * c[2] < 0
    assert r + R(".32") * c[1] > -R(".12")
    for slope, limit in [(R(".32"), R(".32")), (s, R(".385"))]:
        x = -z * slope / (R("1.5") - y * slope)
        assert x > -R(".18") and slope < 2 * y
        p = mul(add(sub(o, a), mul(n, -2 * x), mul(a, x * x)), 1 / (1 + x * x))
        assert norm2(sub(p, c)) < limit**2
    for side in [-1, 1]:
        tip = common(o, c, side)
        normal = cross(c, tip) if side == -1 else cross(tip, o)
        assert any(abs(t) > 0 for t in sub(tip, b))
        assert all(dot(normal, q) < 0 for q in [a, (1, s, 0), (1, s, s * z / y)])
    assert det(c, common(c, mul(a, -1), -1), a) < 0
    cols = [sub(o, a), o, mul(common(c, mul(a, -1), 1), -1)]
    for j in range(3):
        assert det(*cols) * det(*[c if i == j else u for i, u in enumerate(cols)]) > 0


if __name__ == "__main__":
    Y = original(argv[1])
    x = certify(Y[:5], newton(Y[:5], True), True, "5e-7", "8e-9")
    assert all(x[i] > 0 for i in [22, 23, 25, 26])
    assert R(".003040920") < x[27] < R(".003040929")
    size = norm2(parts(x)[2]).sqrt()
    assert size < R(".9998")
    print(
        "Original R, norm of B displacement divided by R (units 1e-12)",
        interval(x[27], 12),
        interval(size, 12),
    )
    global_test(Y, x)
    actual(Y, x, True)
    for i in range(128):
        radial(cell(".860", ".867", i, 128))
    t = R(".385")
    assert (1 - t * t / 2) / 2 - h * t > R(".125")
    assert R(".75") ** 2 - R(".635") ** 2 > R(".398") ** 2
    assert h * t < R(".398") * R(".84") and 1 - R(".84") ** 2 > R(".54") ** 2
    print("Global positivity, 12 independent rows, Omark slack, radial fan (128 cells) pass")
