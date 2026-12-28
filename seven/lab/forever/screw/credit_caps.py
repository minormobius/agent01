"""All common caps in the revised pooled test, including two-edge terms."""

import json

from check import Q, here, norm2, one, rat
from credit import rho
from thin_tips import angle, checked, half, kernel, link, low, zero
from two_still import checked_pair


def terms(p, v, speed, i):
    seq, _, _, t, hts = link(p, v, i)
    for k, j in enumerate(seq):
        if i < 3 and j < 3:
            # Spine edges have K=1 but flow zero, hence no revised contribution.
            continue
        theta = angle(t[k - 1] - half * t[k], hts[k - 1]) + angle(
            t[(k + 1) % len(seq)] - half * t[k], hts[k]
        )
        yield j, kernel(t[k], theta, speed[j] * speed[i].inv())


def total(edges, weights, i):
    def z(a, b):
        return low(weights[a], weights[b]) * weights[a].inv()

    score = donations = zero
    assert set(edges[i]) == {6 + i, (5, 3, 4)[i], (3, 4, 5)[i]}
    for j, K in edges[i].items():
        if j < 6:
            assert 6 + i in edges[j]
            revised = K + rho * (one - z(j, 6 + i))
        else:
            revised = K - rat(2) * rho
        score = score + z(i, j) * revised
        row = (
            rat(5).root()
            - rat(7)
            + sum((z(j, k) * u for k, u in edges[j].items()), zero)
        )
        assert row.lo > 0
        donations = donations + z(i, j) * row * (half if j < 6 else one)
    return score, score + donations


def minimum(values):
    result = values[0]
    for v in values[1:]:
        result = low(result, v)
    return result


def digits(x):
    t = x.lo * 10**6 // Q
    assert x.hi * 10**6 < (t + 1) * Q
    return t


def certify(name, p, v):
    speed = [norm2(w).root() for w in v]
    b = [u.root().root() for u in speed]
    edges = [dict(terms(p, v, speed, i)) for i in range(9)]
    out = []
    all_powers = []
    for i in range(3):
        # Independent lower bounds for all exponents 0 < s <= 1/4.
        estimate = zero
        for j, K in edges[i].items():
            lower = rat(5).root() - rat(7)
            for k, u in edges[j].items():
                lower = lower + low(u, low(one, b[k] * b[j].inv()) * u)
            assert lower.lo > 0
            effective = K + (rho + half * lower if j < 6 else lower - rat(4) * rho)
            estimate = estimate + low(
                effective, low(one, b[j] * b[i].inv()) * effective
            )
        assert estimate.lo * 1000 > 1601 * Q
        all_powers.append(estimate)
        rows = [total(edges, [low(w, cap) for w in b], i) for cap in b]
        out.append(minimum([a[1] for a in rows]))
        if name == "S" and i == 0:
            raw, full = total(edges, b, i)
            print("S, uncapped spine and total", digits(raw), digits(full))
    print(name, "all powers lower, millionths", [digits(x) for x in all_powers])
    print(name, "minimum combined rows, millionths", [digits(x) for x in out])
    assert min(x.lo for x in out) * 1000 > 1615 * Q
    if name == "S":
        assert digits(out[0]) == 1615761
        assert out[0].lo * 10**6 > 1615761 * Q
        assert all_powers[0].lo * 10**6 > 1601077 * Q
    return out


def main():
    data = json.loads((here / "thin_tips.json").read_text())
    data["S"] = json.loads((here / "two_still.json").read_text())
    for name, s in data.items():
        p, v, *_ = checked_pair(s) if name == "S" else checked(name, s)
        certify(name, p, v)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    main()
