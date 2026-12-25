"""Enclose the entire sweep using exact local polynomial coordinates."""

from contextlib import redirect_stdout
from io import StringIO
from math import isqrt
from fractions import Fraction as F
from four import D, E, H, S, allpts, dot, data, bars, rank, gap

z = data("four")
scale = 1000 * D
free = allpts - H
active = [e for e in E if free.intersection(e)]
assert len(active) == 194
curve = z["curve"]
assert len(curve) == 22 and all(not any(c[i]) for c in curve for i in H)
assert all(abs(t) <= 200 * 10**19 for c in curve for row in c for t in row)
excursion = min(dot(curve[0][i], curve[0][i]) for i in free - S)
assert excursion > 9 * 10**28
print("returns", len(free - S), "minimum at zero floor times 1e12", isqrt(excursion) // 10**7)
P = []
for i in range(85):
    for j in range(3):
        coeff = [z[key][i][j] * 10 ** (3 - k) for k, key in enumerate("xvwu")] + [0] * 22
        for k, c in enumerate(curve):
            a = c[i][j] * (scale // 10**19)
            coeff[k] += a
            coeff[k + 2] -= 10 * a
            coeff[k + 4] += 9 * a
        P.append(coeff)


def values(n, k):
    mult = [k**h * n ** (25 - h) for h in range(26)]
    flat = [sum(v * b for v, b in zip(c, mult)) for c in P]
    return [flat[j : j + 3] for j in range(0, 255, 3)], scale * n**25


def local(c, k):
    # Horner compose x=(k+r)/32 first. Square only after translating.
    row = [c[-1]]
    for power, v in enumerate(reversed(c[:-1]), 1):
        row = [k * a + b for a, b in zip(row + [0], [0] + row)]
        row[0] += v * 32**power
    return row


def variation(a):
    return 32 * sum(j * abs(x) for j, x in enumerate(a))


def panels():
    den = scale * 32**25
    top = [0, 0, 0]
    for k in range(-31, 32, 2):
        row = [local(c, k) for c in P]
        deriv = list(map(variation, row))
        speed = max(dot(deriv[i : i + 3], deriv[i : i + 3]) for i in range(0, 255, 3))
        error = change = 0
        for i, j in active:
            poly = [-(den**2)] + [0] * 50
            for h in range(3):
                diff = [u - v for u, v in zip(row[3 * i + h], row[3 * j + h])]
                change += 2 * variation(diff) ** 2
                for l0, v in enumerate(diff):
                    poly[2 * l0] += v * v
                    for b in range(l0):
                        poly[l0 + b] += 2 * v * diff[b]
            error += sum(map(abs, poly)) ** 2
        assert error * 10**18 < 16 * den**4 and speed < den * den and change < 16 * den * den
        top = [max(x, y) for x, y in zip(top, [error, speed, change])]
    print(
        "32 panels. Upper bounds in 1e-12 for residual, speed, variation",
        *[1 + isqrt(v * 10**24) // d for v, d in zip(top, [2 * den * den, den, den])],
    )


def sweep():
    for k in range(-511, 512, 2):
        X, d = values(512, k)
        assert rank([bars(e, (X, free, 0, 1)) for e in active], d, 1100000) == 194
    print("512 rank tests pass at 0.011")
    for k in range(-255, 256, 2):
        X, d = values(256, k)
        with redirect_stdout(StringIO()):
            gap(X, d, 15000)
    print("256 clearances pass at 0.015")
    assert F(".011") - F(1, 10**10) - F("4.001") / 512 > F(".003")
    assert 334 * (F("2.1e-9") + F("3e-12")) < F("1e-6") and 334 * 6 < 10**6
    assert F(".015") - 2 * (F("1.001") / 256 + F("1e-6") + F("1e-60")) > F(".007")


if __name__ == "__main__":
    panels()
    sweep()
