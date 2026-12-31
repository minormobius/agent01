"""Integrate polynomial enclosures exactly, excluding the two tiny switch brackets."""

import sys
from sweep import F, read
from tube import scale, scalar as c
from curve import W, solve
from sweep import tangent


def area(table):
    x0, x1, x2, x3 = map(F, ("-.4", "-.39986937520239137", "-.38533491506506940", "-.365"))
    gap = F(1, 10**17)
    ranges = {"inside": (x0, x1), "active": (x1 + gap, x2), "free": (x2 + gap, x3)}
    end = x0
    total = error = 0
    for mode, left, right, q in table:
        lower, u = ranges[mode]
        a, b = max(lower, left), min(u, right)
        if a >= b:
            continue
        if end in (x1, x2):
            end += gap
        assert end == a
        end = b
        mid = (left + right) / 2
        h = (right - left) / 2
        A, B = (a - mid) / h, (b - mid) / h
        w = q[W]
        total += sum(t * h * (B**i - A**i) / i for i, t in enumerate(w.c, 1)) / scale - (b - a) * F(
            ".83"
        )
        # The certified fixed point lies within half the radius of the predictor.
        error += (b - a) * w.e / (2 * scale)
        assert w.low > c(".83").high and w.high < c(".87").low
    assert end == x3
    rectangle = (x3 - x0) * F(".04")
    low = (total - error) / rectangle
    high = (total + error + 2 * gap * F(".04")) / rectangle
    print("Area fraction in 1e-14", int(low * 10**14), -int(-high * 10**14 // 1))
    assert F(".64447377193") < low < high < F(".64447377194")
    # Strict concavity gives a global upper bound from one supporting line.
    w = []
    for r in ["-.38765501", "-.38765493"]:
        y, g = solve(c(r), "active")
        w.append((y[W] - c(".845") - (y[3] + c(".4")) * c(1, 3), tangent(g)[W] - c(1, 3)))
    (v, k), (_, lower) = w
    assert k.low > 0 > lower.high
    lo, hi = v.endpoints(14)[0], (v + k * c("8e-8")).endpoints(14)[1]
    print("Maximum excess over fan in 1e-14", lo, hi)
    assert 545618900900 < lo < hi < 545618901100


if __name__ == "__main__":
    area(read(sys.argv[1]))
