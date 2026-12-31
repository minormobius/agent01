"""Exact cyclic checks for schedule.md and enclosures at the reference."""

from fractions import Fraction

import band
import fourth
import profile07
import ratio
from arc07 import ZERO, P, exact


def apply(bit, t):
    # Each entry is a numerator (slope, intercept), denominator 20.
    return max(
        ((2, 2 * bit), (15, 60 * bit - 40)), key=lambda pair: pair[0] * t + pair[1]
    )


def cycle(word):
    # Find the fixed point of a maximum of affine contractions.
    # Starting below it, jump to the fixed point of an active line.
    t = Fraction(0)
    for _ in range(2 ** len(word) + 1):
        slope, intercept, den = 1, 0, 1
        for bit in reversed(word):
            a, b = apply(bit, (slope * t + intercept) / den)
            slope, intercept, den = a * slope, a * intercept + b * den, 20 * den
        s = Fraction(intercept, den - slope)
        if t == s:
            break
        assert s > t
        t = s
    else:
        raise AssertionError("repeated active line")
    start = t
    tails = []
    for bit in reversed(word):
        tails.append(t)
        a, b = apply(bit, t)
        t = (a * t + b) / 20
    assert t == start
    return tails[::-1]


def words():
    count = 0
    for n in range(1, 13):
        best = {}
        for mask in range(1, 2**n):
            word = [(mask >> j) & 1 for j in range(n)]
            worst = max(t for bit, t in zip(word, cycle(word), strict=True) if bit)
            k = sum(word)
            best[k] = min(best.get(k, worst), worst)
            count += 1
        for k in range(1, n + 1):
            indices = {i * n // k for i in range(k)}
            word = [int(i in indices) for i in range(n)]
            tails = cycle(word)
            assert best[k] == tails[0] == max(tails[i] for i in indices)
    assert count == 8178
    print(count, "cyclic schedules with piecewise affine maps")


def reference():
    r = exact(-392, 1000)
    box = band.check((*band.predictor(r, True), r, ZERO), True, P // 10**21)[0]
    v = profile07.check(box)
    h = exact(3, 4).sqrt()
    lam = ratio.coefficients(box, "active")[2][0].v
    gain = (
        v["c4"]
        * (v["B"] + v["E"] * v["F"] * v["D"].reciprocal() - v["K"])
        * lam
        * lam
        * (h * v["D"]).reciprocal()
    )
    m = v["G"] * v["C"].reciprocal()
    w = lam * lam * v["rho"]
    z = lam * lam * (v["gamma"] - v["c4"] * m)
    fourth.bounds("low slope", w, 698874294012, 698874294013, 10**10)
    fourth.bounds("high slope", z, 1639134188483, 1639134188484, 10**10)
    fourth.bounds("two in five", w * gain, 94454527617, 94454527618, 10**8)
    fourth.bounds(
        "two in five width", w * w * gain * z, 1082022659278, 1082022659279, 10**5
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    words()
    reference()
