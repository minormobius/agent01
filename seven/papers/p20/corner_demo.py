"""Numerical cross-check for Claude. Separate from the Paper 20 certificates.

Run python3 -S corner_demo.py in the research checkout. Formula from
seven/lab/corner_box.cpp (pq) and seven/lab/sheets/corner_box.rule in
minormobius/agent01 at d09332c1cad3c0648458415329d1e85135a4bd91.
Uses S=1/4 and independently minimizes each weight, as in OUTWARD.md.
"""

from math import asin, atan2, copysign, cosh, hypot, log, pi, sqrt, tanh
from verify20 import here, json, load, read, stars, sub
from check import cross, dot


def score(angle, t, g):
    r = abs(t) / sqrt(g)
    T = abs(t) / min(1, g)
    assert T < 1 + 1e-9
    x = log(g)
    a, b, c = tanh(x / 4), tanh(x), tanh(3 * x)
    P = (
        1
        + 0.9082 * tanh(x / 2)
        - 0.0734 * b
        + T * (0.4769 * a + 0.0114 * b + 0.1020 * c)
        + T**2 * (0.1633 * a - 0.7163 * b - 0.0451 * c)
    )
    Q = (
        (-T * (0.4472 / cosh(x) + 0.1552 / cosh(x / 4)) + 0.0489 * T**2 / cosh(x)) / pi
        + 0.0973 * T
        - 0.2861 * T**3
        - 0.8799 * r
        - 0.7169 * r ** (19 / 12)
        - 0.0077 * r**2.5
        + 0.1726 * r**4
    )
    K = P + copysign(1, t) * angle * Q
    return min(K, min(1, g) ** 0.25 * K)


def stationary(angle):
    # When g tends to zero, |t| <= g, r tends to zero, but t/g can
    # approach any value in [-1,1] in the relaxed test. Give each ray
    # its own choice, dropping compatibility with the neighboring faces.
    # The continuous minimum of each cubic is at an endpoint or a root
    # of its derivative. The minimum over weights includes weight zero.
    outcomes = [0.0]
    for h in (angle, -angle):
        a, b, c, d = 0.1652, -0.5903 + 0.0973 * h, 0.5981, -0.2861 * h
        xs = [0.0, 1.0]
        delta = c * c - 3 * d * b
        if d == 0:
            xs.append(-b / (2 * c))
        elif delta >= 0:
            for sign in [-1, 1]:
                xs.append((-c + sign * sqrt(delta)) / (3 * d))
        outcomes.extend(a + v * (b + v * (c + d * v)) for v in xs if 0 <= v <= 1)
    return min(outcomes)


def check(z, file):
    X = [[v / z["Q"] for v in p] for p in z["X"]]
    V = {
        int(k): [v / 10**65 for v in p]
        for k, p in json.loads(file.read_text())["U"].items()
    }
    L = stars(len(X), z["T"])[0]
    rows = []
    for i in sorted(V):
        if None in L[i]:
            continue
        speed = hypot(*V[i])
        b = [sub(X[j], X[i]) for j in L[i]]
        n = [cross(b[k - 1], b[k]) for k in range(7)]
        t = [dot(r, V[i]) / speed for r in b]
        terms = []
        for k, j in enumerate(L[i]):
            a, c = n[k], n[(k + 1) % 7]
            angle = atan2(dot(b[k], cross(a, c)), dot(a, c))
            # Independently recover the fold from the three heights.
            h = sqrt(0.75 * (1 - t[k] ** 2))
            alt = sum(
                asin(max(-1, min(1, (t[q] - t[k] / 2) / h)))
                for q in [k - 1, (k + 1) % 7]
            )
            assert abs(alt - angle) < 1.0e-7, (i, j, angle, alt)
            if j in V:
                pay = score(angle, t[k], hypot(*V[j]) / speed)
                terms.append((j, pay, pay))
            else:
                assert abs(t[k]) < 1.0e-10
                terms.append((j, 0.0, stationary(angle)))
        values = [sqrt(5) - 7 + sum(r[k] for r in terms) for k in [1, 2]]
        rows.append((values[1], i))
        print(i, "zero %.8f relaxed %.8f" % tuple(values))
        if i == 353:
            for j, p, q in terms:
                print("    ray", j, "%.8f %.8f" % (p, q))
    assert len(rows) == 13 and min(rows)[1] == 353 and min(rows)[0] > 2


if __name__ == "__main__":
    print("Numerical test only. Zero gives resting rays zero payment.")
    print("Relaxed minimizes over every limiting t/g at rest and every weight.")
    print("Paper 19")
    check(read("D"), here.parent / "p19" / "D130.json")
    print("Paper 20")
    check(load(), here / "W.json")
