"""Replay Paper 11. Exact rational checks adapted from Paper 10, plus a binary64 C++ verifier."""

import argparse
import itertools
import os
import subprocess
import tempfile
from fractions import Fraction as Q
from math import comb, factorial, isqrt
from pathlib import Path

if not __debug__:
    raise RuntimeError("Enable assertions")


class I:
    def __init__(self, a, b=None):
        self.a, self.b = Q(a), Q(b if b is not None else a)
        assert self.a <= self.b

    def __add__(self, y):
        y = interval(y)
        return I(self.a + y.a, self.b + y.b)

    __radd__ = __add__

    def __neg__(self):
        return I(-self.b, -self.a)

    def __sub__(self, y):
        return self + (-interval(y))

    def __rsub__(self, y):
        return -self + y

    def __mul__(self, y):
        y = interval(y)
        products = [p * q for p in (self.a, self.b) for q in (y.a, y.b)]
        return I(min(products), max(products))

    __rmul__ = __mul__

    def __truediv__(self, y):
        y = interval(y)
        assert y.a > 0
        return self * I(1 / y.b, 1 / y.a)

    def sqrt(self):
        assert self.a >= 0
        scale = 10**32

        def floor_root(x):
            return isqrt(x.numerator * scale**2 // x.denominator)

        return I(Q(floor_root(self.a), scale), Q(floor_root(self.b) + 1, scale))


def interval(y):
    return y if isinstance(y, I) else I(y)


def small(z):
    # Enclose atan at a rational scalar by two consecutive partial sums.
    assert abs(z) <= Q(1, 2)
    a = sum((-1) ** j * z ** (2 * j + 1) / (2 * j + 1) for j in range(30))
    b = a + z**61 / 61
    return I(min(a, b), max(a, b))


pi = 16 * small(Q(1, 5)) - 4 * small(Q(1, 239))
assert Q("3.1415926") < pi.a < pi.b < Q("3.1415927")
root3 = I(3).sqrt()


def atan(x):
    def point(y):
        if y < 0:
            return -point(-y)
        if y > 1:
            return pi / 2 - point(1 / y)
        if y > Q(1, 2):
            return pi / 4 + small((y - 1) / (y + 1))
        return small(y)

    return I(point(x.a).a, point(x.b).b)


def phi(q, r2, dot):
    n = root3 * q * r2.sqrt()
    assert n.a > 0
    # atan2(n, dot), including angles on either side of pi/2
    return pi / 2 - atan(dot / n)


def atanh_twice(z):
    assert abs(z) <= Q(1, 3)
    a = 2 * sum(z ** (2 * k + 1) / (2 * k + 1) for k in range(24))
    return I(a - Q(1, 10**23), a + Q(1, 10**23))


def power(x, s):
    # Enclose log(x) by binary reduction, then exp(s log x).
    def endpoint(t):
        k = 0
        while t > 2:
            t /= 2
            k += 1
        while t < 1:
            t *= 2
            k -= 1
        y = (atanh_twice((t - 1) / (t + 1)) + k * atanh_twice(Q(1, 3))) * s
        scale = 10**21
        a = Q(y.a * scale // 1, scale)
        b = Q(y.b * scale // 1 + 1, scale)
        assert -1 <= a <= b <= 1
        err = Q(3, factorial(25))

        def exp(t):
            return sum(t**i / factorial(i) for i in range(25))

        return I(exp(a) - err, exp(b) + err)

    return I(endpoint(x.a).a, endpoint(x.b).b)


def witness(data, s, margin):
    t1, t2, q0, q2 = map(I, data.split())
    t = [I(1), t1, t2]
    q = [q0, I("1e-15"), q2]
    r2 = [
        t[i] * t[i] + t[i] * t[i - 1] + t[i - 1] * t[i - 1] + q[i] * q[i]
        for i in range(3)
    ]
    assert r2[0].a > r2[1].b > r2[2].a and all(e.a == e.b for e in r2)
    r = [z.sqrt() for z in r2]
    a = [
        phi(q[i], r2[i], r2[i] + 3 * t[i] * t[i - 1] / 2) - 2 * pi / 7 - Q(margin)
        for i in range(3)
    ]
    for i in range(3):
        j = (i + 1) % 3
        slow, fast = max(i, j), min(i, j)
        z, w = -t[i - 1] - t[i] / 2, t[j] + t[i] / 2
        D = atan(z / q[i]) - atan(w / q[j])
        sign = 1 if t[i].a > 0 else -1
        x = root3 * sign * t[i] / (2 * r[slow])
        rho = r[slow] / r[fast]
        x3 = x * x * x
        F = (
            I(".91") * x * rho
            + I(".732") * x3
            - x3 * rho
            + I(".594") * x3 * x
            - I(".352") * x3 * x3
        )
        a[slow] -= sign * F * D
    assert a[0].a > 0 > a[2].b
    total = a[0] * power(r[0] / r[1], Q(s)) + a[1] + a[2] * power(r[2] / r[1], Q(s))
    assert total.b < -Q("1e-9")
    print("through", s, "at margin", margin, "normalized difference below -1e-9")


witness("-.11963664 .08420087 9.00761217 .01188104", ".259464694", "0")
witness("-.12039700 .08474981 8.96922756 .01196921", ".261165889", ".001")


# The interpolation error incurred at the interior point t is at most
# A*t*(1-t). Compare A with (sqrt(left)+sqrt(right))^2 exactly.
here = Path(__file__).resolve().parent
nodes = [
    tuple(map(Q, line.split()))
    for line in (here / "nodes.txt").read_text().splitlines()
]
assert len(nodes) == 16 and nodes[0][0] == Q(".259464695") and nodes[-1][0] == 1
assert nodes[1][0] == Q(".261165890")
for rho in (0, 1):
    coeff = [0, Q(".91") * rho, 0, Q(".732") - rho, Q(".594"), 0, Q("-.352")]
    for j in range(7):
        c = sum(coeff[k] * Q(comb(j, k), comb(6, k)) for k in range(j + 1))
        assert 0 <= c <= Q(".974")
assert 2 * (1 + 2 * Q(".974") - Q(2, 7)) * Q("3.142") / Q("2.718") ** 2 < Q("2.27")
for i, ((a, u), (b, v)) in enumerate(itertools.pairwise(nodes)):
    target = Q(".001") if i else Q(0)
    assert a < b and min(u, v) > target
    left, right = u - target, v - target
    gap = Q("2.27") * (b / a - 1) ** 2 - left - right
    assert gap < 0 or gap**2 < 4 * left * right
print("Bernstein bound and all 15 interpolation inequalities verified", flush=True)

# Section 9. A separate formula, with its own endpoints and margin.
quarter = [(Q(t), Q(".0004")) for t in (".250", ".255", ".260")]
for rho in (0, 1):
    coeff = [
        0,
        Q("1.013") * rho,
        0,
        Q(".100") - Q("1.107") * rho,
        Q("1.557"),
        0,
        -Q(".705"),
    ]
    for j in range(7):
        c = sum(coeff[k] * Q(comb(j, k), comb(6, k)) for k in range(j + 1))
        assert 0 <= c <= Q(".952")
assert quarter[0][0] == Q(1, 4) and quarter[-1][0] > nodes[0][0]
for (a, u), (b, v) in itertools.pairwise(quarter):
    assert a < b and Q("2.27") * (b / a - 1) ** 2 < 4 * min(u, v)
print("Second rule verified for Bernstein bound and interval spacing", flush=True)

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument(
    "--rational-only", action="store_true", help="Skip the endpoint search"
)
parser.add_argument(
    "--stress", action="store_true", help="Also run the floating gradient checks"
)
args = parser.parse_args()
if args.rational_only:
    print("Endpoint inequalities NOT replayed")
    raise SystemExit(0)
flags = ["-std=c++17", "-O3", "-ffp-contract=off", "-fno-math-errno", "-fopenmp"]
os.environ.setdefault("OMP_NUM_THREADS", "4")
with tempfile.TemporaryDirectory() as tmp:
    binary = Path(tmp) / "verify"

    def build(name):
        subprocess.run(
            [os.environ.get("CXX", "g++"), *flags, str(here / name), "-o", str(binary)],
            check=True,
        )

    for label, pairs, reference_file in [
        ("F2", nodes, "counts.txt"),
        ("Quarter", quarter, "quarter.txt"),
    ]:
        if label == "Quarter":
            flags.append("-DQUARTER")
        print(label, flush=True)
        if args.stress:
            build("stress.cpp")
            subprocess.run([str(binary)], check=True)
        build("cert.cpp")
        reference = (here / reference_file).read_text().splitlines()
        count = 0
        for i, (s, m) in enumerate(pairs):
            x, y = s * 10**9, m * 10**12
            assert x.denominator == y.denominator == 1
            line = subprocess.check_output(
                [str(binary), str(x), str(y)], text=True
            ).strip()
            a, b, n, *charts = map(int, line.split())
            assert (
                (a, b) == (x, y)
                and len(charts) == 16
                and min(charts) > 0
                and sum(charts) == n
            )
            if line != reference[i]:
                print(
                    "Subdivision counts differ from the recorded run. Check compiler and platform."
                )
            print(f"{a / 10**9:.9f}  {b / 10**12:.12f}  {n} boxes", flush=True)
            count += n
        print("Verified", len(pairs), "endpoints,", count, "boxes")
