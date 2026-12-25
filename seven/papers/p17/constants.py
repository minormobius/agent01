"""Rational checks for the estimates in Sections 1 and 4."""

from balls import L, H, F

if not __debug__:
    raise RuntimeError("Enable assertions")
assert 0 < L < H < 1 and L * L - 3 * L + 1 > 0 > H * H - 3 * H + 1
assert (2 + H) * H < 1
assert H**4 * 46 < 1
for c, bound in [(F(7, 2), F(1, 400)), (4, F(65, 1000))]:
    assert c * H**2 < 1
    retained = 1 - H - 2 * H**3 - (1 + 2 * H) * F(10001, 10000) / c
    assert retained > bound
    print("C", c, "retained length >", retained * 10**6 // 1, "millionths")
for k, limit in enumerate(
    ["0.068", "0.001448", "0.00003081", "0.000000656", "0.000000014"], 2
):
    assert (F(7, 2) * H**k) ** 4 < F(limit)
    print("depth", k, "upper bound", limit)
