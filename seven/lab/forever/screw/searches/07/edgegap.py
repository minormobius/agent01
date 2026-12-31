"""The sharp quadratic coefficient on the z=0 boundary."""

import bridge
import fourth
import peak
import ratio
from arc07 import Arc, N, P
from neighbor import dot, minus
from sheet07 import Rate


def coefficient(box, branch):
    tangent = ratio.tangent(box, branch)
    X = peak.geometry(*(Rate(v, d) for v, d in zip(box, tangent, strict=True)))
    Y = peak.inverse(X)
    a = X["A"]
    one, zero = a[:2]
    h = X["B"][1]
    line, g, j = [minus(X[v], a) for v in "OGJ"]
    n0, n1, n2 = [peak.normal(X, f) for f in ("UOA", "AOR", "AJG")]
    w0, w1 = (-dot(n2, peak.solve(a, n0, n1, zero, v, 1 - v)) for v in (one, zero))
    i = (dot(line, g) - 2 * dot(line, j)) * 2 * (one * 3).reciprocal()
    k = dot(line, g) + i * (one * 2).reciprocal()
    B = 2 * dot(n1, Y["O"])
    C = 2 * k * dot(n2, Y["G"])
    D = 2 * i * dot(n2, Y["J"])
    assert min(q.v.lo for q in (w0, w1, i, k, B, C, D, C - D)) > 0
    assert 2 * dot(line, g).v.lo > P
    return (w1 * B + C) * (h * (1 + w1 + w0)).reciprocal()


def full():
    # Left endpoints in units of 10^-8. At each join evaluate on
    # the full bracket from band, including the root uncertainty.
    targets = {
        bridge.RT: 118936780,
        -392 * P // 1000: 128508339,
        bridge.RU: 136078034,
        -372359 * P // 10**6: 169669704,
        -365 * P // 1000: 188708481,
    }
    seen = set()
    count = 0
    for box, branch in ratio.cells():
        if branch == "interior":
            continue
        value = coefficient(box, branch)
        assert value.d.lo > 0
        count += 1
        r = box[3]
        for point, lo in targets.items():
            if not r.lo <= point <= r.hi:
                continue
            assert not r.err and not any(r.c[2:]) and r.c[1] > 0
            x, rem = divmod((point - r.c[0]) * P, r.c[1])
            rad = (
                bridge.UNIT_R * P // r.c[1] + 2
                if point in (bridge.RT, bridge.RU)
                else int(rem != 0)
            )
            assert abs(x) + rad <= P
            t = Arc((x,) + (0,) * (N - 1), rad)
            width = 2 if point == -365 * P // 1000 else 1
            fourth.bounds(
                str(point) + " / 10^30",
                fourth.restrict(value.v, t),
                lo,
                lo + width,
                10**8,
            )
            if point == bridge.RU:
                slope = 11096 if branch == "active" else 25924
                fourth.bounds(
                    "U slope " + branch,
                    fourth.restrict(value.d, t),
                    slope,
                    slope + 1,
                    1000,
                )
            seen.add((point, branch))

    assert count == 60 and {p for p, _ in seen} == targets.keys()
    assert all((bridge.RU, b) in seen for b in ("free", "active"))
    print(count, "boundary cells, all signs strict, positive derivatives")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    full()
