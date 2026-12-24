"""Strict rational lower bounds uniform in 0 <= d <= 1. Use Python 3.10+."""

from fractions import Fraction as Q

assert __debug__
p = Q(19, 12)
delta = Q(1, 10000)
assert delta / 2 == Q(1, 20000)
c = Q(7, 1000) - 7 * delta
assert c == Q(63, 10000)


def tail(k):
    # Certify ceiling of 10^12 k^(-19/12).
    lo, h = 0, 10**12
    while h - lo > 1:
        m = (lo + h) // 2
        if m**12 * k**19 >= (10**12) ** 12:
            h = m
        else:
            lo = m
    t = Q(h, 10**12)
    assert t**12 * k**19 >= 1
    return t


def test(label, m, k, denom):
    e = 22 * tail(k)
    assert 0 < e < m
    if label == "printed":
        margin = m / 22 - e / m
        assert margin > Q(28, 10**5)
    else:
        # B <= A'-m and B <= 22-A'. The maximum of (B+e)/A'
        # is attained at A'=(22+m)/2 for this pair of constraints.
        margin = 2 * (m - e) / (22 + m)
    assert margin / p > Q(1, denom)
    print(label, "retained", m, "cap", k, "log rate >=", margin / p, ">", Q(1, denom))


test("printed", c, 10**6, 6000)
test("joint", c, 256, 6000)
test("joint", c, 1024, 3000)
test("joint", c, 10**6, 2800)
# Conditional on the stronger independent P2 enclosure linked in README.
m = Q(7, 400) - 7 * delta
test("P2 extra", m, 128, 2700)
test("P2 extra", m, 256, 1300)
