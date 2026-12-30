"""Full rectangle. Check parameter caps, contact, the motion cone and its limiting tangent."""

from vec import (
    R,
    h,
    a,
    b,
    k,
    W,
    frame,
    add,
    mul,
    sub,
    dot,
    cross,
    det,
    norm2,
    common,
    turn,
    cell,
    ring,
)
from ast import parse, literal_eval, Assign
from pathlib import Path


def check(w, r, delta):
    o, c, e, N = frame(w, r)
    _, y, z = o
    _, v, f = c
    assert y > 0 and z > R(".48") and 0 < f < R(".5") and N[2] > 0
    tau = f / (2 * N[2])
    t0 = (2 * dot(c, o) - w) / dot(o, N)
    t1 = (1 + tau * tau).sqrt() + tau
    assert dot(o, N) > 0 and R(".65") < t0 < 1 < t1 < R("1.5") and 1 / t1 < R(".8")
    # Contact point is strictly on the segment even when its C coefficient disappears.
    lam = (4 * w - 2 * dot(o, c)) / 3
    mu = (4 * dot(o, c) - 2 * w) / 3
    nu = 4 * dot(o, N) / 3
    assert lam > mu > 0 and lam + nu * nu / (4 * mu) > 1, (w, r, lam, mu, lam + nu * nu / (4 * mu))
    M0 = sub(mul(N, tau), mul(e, R(".5")))
    Md = add(M0, mul(N, delta))
    E = h * M0[0] - M0[1] / 2
    X, Y, Z = Md
    den = -Y / 2 - h * X - Z * z / (2 * y)
    assert E / z > 2 * h * Z / 3 and E * y / z > Z / 2 and den > 0 and M0[0] > 0
    L = max(((R(".5") + r) / (-2 * r * h)).upper(), (X / den).upper())
    assert L < 2 * y and r + L * (v + f * z / y) < 0
    cap = (z * L / (R("1.5") - y * L)).upper()
    assert 0 < cap < R(".15") and min((z - R(".3") * y).lower(), (y - R(".3") * z).lower()) > 0
    m = sub(a, mul(o, R(".5")))
    n = cross(a, o)
    assert dot(c, o) > R(".5") and dot(m, b) > 0 and dot(n, b) < 0
    assert dot(m, c) < R("-.6") and R("-.17") < dot(n, c) < 0
    p = add(
        mul(o, R(".5")),
        mul(m, (cap * cap - 1) / (1 + cap * cap)),
        mul(n, 2 * cap / (1 + cap * cap)),
    )
    assert norm2(sub(p, c)) < R(".32") ** 2
    for sign in [-1, 1]:
        s = common(o, c, sign)
        assert norm2(sub(s, b)) > 0
        J = cross(c, s) if sign < 0 else cross(s, o)
        assert all(dot(J, u) < 0 for u in [a, (1, L, 0), (1, L, L * z / y)])
    assert det(c, common(c, mul(a, -1), -1), a) < 0
    neg = mul(common(c, mul(a, -1), 1), -1)
    cols = [sub(o, a), o, neg]
    for i in range(3):
        assert det(*cols) * det(*[c if j == i else cols[j] for j in range(3)]) > 0
    for param in (10, -20):
        s = turn(c, b, param)
        p = add(mul(o, R(".5")), n)
        tips = [s, common(s, p, -1), p, o, a]
        assert all(dot(v, e) < R("1.5") for v in tips)
        if param < 0:
            assert all(det(sub(a, b), sub(t, b), e) < 0 for t in tips[:4] + [c, mul(a, 0)])
            assert all(dot(v, N) > 0 for v in tips)
            assert all(det(i, j, e) > 0 for i, j in zip([c] + tips, tips + [b], strict=True))
            continue
        assert all(det(i, j, W) > 0 for i, j in ring([b, c] + tips))
        assert all(det(a, j, W) < 0 for j in [c] + tips[:-1])
        Q = sub(sub(mul(c, 2), b), mul(N, t0))
        assert dot(N, p) > 0 and dot(Q, p) < 0
        assert all(dot(sub(mul(b, 2), c), t) < 0 for t in tips[:3])
        assert all(t[1] < h for t in tips + [c])
        ell = cross(c, s)
        assert dot(ell, b) < 0 and dot(N, ell) > 0 and dot(M0, ell) > 0
        assert all(det(sub(c, b), sub(t, b), k) > 0 for t in (a, mul(a, 0)))
        assert all(det(sub(b, c), sub(t, c), ell) < 0 for t in (s, mul(a, 0)))
        rho = R(".5") - h * f / (1 - f * f).sqrt()
        assert rho > 0 and M0[1] < 0 and -M0[1] / h + dot(M0, W) / 4 > 0


def reference():
    box = [
        (-681528, -481605, 550977),
        (60197, 18395, 998017),
        (-834317, 18395, 550977),
        (-817863, -481605, -314892),
        (-834317, -981605, 550977),
    ]
    o, A, B, c, d = [tuple(R(v, 300) / 10**6 for v in p) for p in box]
    K = cross(A, B)
    assert R(".83") < dot(o, B) < R(".87") and R("-.4") < dot(A, c) < R("-.365")
    assert dot(o, K) > 0 and dot(c, K) > 0 and det(B, c, d) > 0 and det(sub(d, B), sub(c, B), K) < 0
    print("old coordinate box strictly inside the exclusion region")
    rows = next(
        literal_eval(node.value)
        for node in parse(Path("fourchain.py").read_text()).body
        if isinstance(node, Assign) and node.targets[0].id == "POINTS"
    )
    o, A, B, c, d = [
        tuple(R(x, 2 * 10**6) / 10**15 for x in sub(rows[i], rows[2])) for i in [0, 1, 3, 4, 5]
    ]
    N = cross(B, c)
    normal = mul(cross(A, B), 1 / h)
    tau = dot(c, normal) / (2 * dot(N, normal))
    assert dot(o, B) > R(".85")
    H0 = 2 * R.atan2(2 * dot(c, o) - dot(o, B), dot(o, N))
    H = R.atan2(dot(d, N), h * h - dot(d, add(B, c)) / 2)
    angles = [H0, H, R.pi() / 2 + tau.atan(), R.pi() / 2 + (tau + R(".05")).atan()]
    angles.append(angles[2] - angles[1])
    for name, v, endpoints in zip(
        ["contact", "old", "threshold", "forced through", "difference"],
        angles,
        [
            ("85.80979", "85.80984"),
            ("107.9873", "107.9874"),
            ("108.5850", "108.5851"),
            ("111.1188", "111.1189"),
            (".59769", ".59772"),
        ],
        strict=True,
    ):
        assert R(endpoints[0]) < v * 180 / R.pi() < R(endpoints[1]), (name, v * 180 / R.pi())
        print(name, *endpoints, "degrees")


if __name__ == "__main__":
    assert 75**2 - 57**2 > 48**2 and 716**2 < 4 * 30 * 5600
    assert (32 * h / 48) ** 2 < 1 - R(".81") ** 2 and 2 * (1 - R(".81")) < R(".62") ** 2
    for i in range(96):
        for j in range(96):
            check(
                cell(".83", ".87", i, 96),
                cell("-.4", "-.365", j, 96),
                R(".01" if i < 48 else ".05"),
            )
    print("9216 closed cells pass the fan, contact, slopes, projections and critical signs")
    reference()
