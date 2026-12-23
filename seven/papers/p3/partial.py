"""For a six-face fan the seventh triangle prescribes a unit chord."""

from math import isqrt
from band import index


def chords(fans, X, F, m, H):
    side = index(F)
    data = []
    for i in range(232, 617):
        p = fans[i]
        if len(p) == 7:
            a, b = p[0], p[-1]
            assert side[m[i], m[b]] == m[a]
            d2 = sum((s - t) ** 2 for s, t in zip(X[a], X[b]))
            d = isqrt(d2 * 10**16) // H
            data.append((i, a, b, d))
    assert len(data) == 69 and sum(t[3] < 10**8 for t in data) == 35
    assert all(abs(d - 10**8) > 5433000 for *_, d in data)
    near = min(data, key=lambda r: abs(r[3] - 10**8))
    assert near == (368, 600, 1935, 94566678)
    assert min(data, key=lambda r: r[3]) == (552, 1970, 1843, 502587)
    print(
        "One-face gaps",
        len(data),
        "below unit length 35, above 34. Closest at 368, shortest at 552.",
    )
    return data


def long_chords(fans, X, H):
    # Radii of possible tips around a unit segment are sqrt(3)/2.
    out = {}
    for i in range(232, 617):
        if len(fans[i]) != 6:
            continue
        a, b = fans[i][0], fans[i][-1]
        u = sum((s - t) ** 2 for s, t in zip(X[a], X[b]))
        if u > 3 * H * H:
            out[i] = [a, b]
            assert (
                u * 10**12
                > (2 * [27514, 100792, 37239, 46845][len(out) - 1] + 1732051) ** 2 * H**2
            )
    assert out == {280: [726, 725], 297: [765, 764], 341: [868, 867], 360: [909, 908]}
    # Strict lower bound on the largest required endpoint displacement.
    assert 173205081**2 > 3 * 10**16
    d2 = sum((s - t) ** 2 for s, t in zip(X[765], X[764]))
    assert d2 * 10**16 > 193363674**2 * H * H
    print("Four excessive chords. At 297 one endpoint must move more than 0.10079.")
    return out
