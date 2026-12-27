"""Integer inequalities in shadow.md. Python 3.10+, standard library only."""

from bisect import bisect_left
from math import factorial, isqrt

from check import Q, rat
from order import twist


def ratio_table():
    # grid of angles u=m/4096 below pi/2
    den = 4096
    d = factorial(11) * den**11
    low = []
    ratios = []
    for m in range(1, 6434):
        a = sum(
            (-1) ** i
            * m ** (2 * i + 1)
            * (d // (factorial(2 * i + 1) * den ** (2 * i + 1)))
            for i in range(6)
        )
        assert 0 < a < d
        low.append(a * a * 10**12 // (d * d))
        ratios.append(1 + 10**6 * m * d // (den * a))
    assert low == sorted(low)
    ratios.append(1570797)  # pi/2 < 1.570797
    return low, ratios


def corners():
    low, ratio = ratio_table()
    n = 128
    m = 512
    top = 0
    for i in range(n):
        # x = sqrt(3) tan(phi) between i/n and (i+1)/n
        den = 4 * (3 * n * n + i * i)
        c = [12 * n * n, 3 * (n + i + 1) ** 2, 3 * (n - i) ** 2]
        for j in range(3 * m // 4):
            val = 0
            for a in c:
                b = 4 * (j + 1) * den + 4 * (3 * m - 4 * j) * a
                # b/(3*m*den) bounds 4[t + (3-4t)c^2]/3
                root = isqrt(10**12 * b // (3 * m * den)) + 1
                z = 1 + 10**12 * (j + 1) * b // (3 * m * m * den)
                val += 2 * root * ratio[bisect_left(low, z)]
            top = max(top, val)
    print("Upper bound for the sum of three angle ratios", top, "/ 10^12")
    assert top < 9100 * 10**9


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    corners()
    for d in (500, 520):
        assert twist(rat(1, d)).hi * 250 < Q
