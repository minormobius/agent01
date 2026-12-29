"""Check every fine-table price of a specific corner_box build using integers."""

import argparse
import itertools
import struct
import subprocess
from fractions import Fraction as F
from functools import cache
from hashlib import sha256
from io import BytesIO
from math import ceil, floor
from pathlib import Path
from tempfile import TemporaryDirectory

from star_grid import PI, S, atan

Q = 2**96
PLO, PHI = F(PI, S), F(PI + 1, S)
CPP = "e6fbd2f4229dd2c1fcd39ca4c0f59eef5e7677b350c3df368c8309bf0a2077f7"
RULE = "b038cac2cce5e51a9301e1da359a4d307054ecc59dbd6ebbaf42713d0a961505"


def capture(directory):
    directory = directory.resolve()
    assert sha256((directory / "corner_box.cpp").read_bytes()).hexdigest() == CPP
    rule = directory / "sheets/corner_box.rule"
    assert sha256(rule.read_bytes()).hexdigest() == RULE
    with TemporaryDirectory() as tmp:
        exe = Path(tmp) / "extract"
        subprocess.run(
            [
                "g++",
                "-O3",
                "-march=native",
                "-fno-math-errno",
                "-fno-trapping-math",
                "-ffinite-math-only",
                "-fno-signed-zeros",
                "-fopenmp",
                "-w",
                "-I",
                directory,
                Path(__file__).resolve().with_suffix(".cpp"),
                "-o",
                exe,
            ],
            check=True,
        )
        return subprocess.check_output([exe, rule])


@cache
def power(x, n, k):
    """Floor of Q*x^(n/k) for 0<=x<=1."""
    assert 0 <= x <= 1
    a = x**n
    m = (a.numerator * Q**k) // a.denominator
    l, r = 0, Q + 1
    while r - l > 1:
        t = (l + r) // 2
        if t**k <= m:
            l = t
        else:
            r = t
    assert l**k <= m < (l + 1) ** k
    return l


def ratio(x):
    return (x - 1) / (1 + x)


def wave(x):
    return 2 * x / (1 + x * x)


def terms(lo, hi, slow):
    # Endpoints in reciprocal speed for the fast branch. hi=None is infinity.
    if slow:
        assert 0 <= lo < hi <= 1
        a, b = lo, hi
    else:
        assert lo >= 1 and (hi is None or hi > lo)
        a, b = F(0) if hi is None else 1 / hi, 1 / lo

    def tanh(n):
        left, right = (
            (a**n, b**n) if n else (F(power(a, 1, 2), Q), F(power(b, 1, 2) + 1, Q))
        )
        l, h = ratio(left), ratio(right)
        if not slow:
            l, h = -h, -l
        return floor(Q * l), ceil(Q * h)

    return a, b, tanh


def coarse(lo, hi, slow, data):
    m0, m1, *values = map(F, data)
    assert m0 == min(lo, 1) and m1 == (F(1) if hi is None else min(hi, 1))
    a, b, tanh = terms(lo, hi, slow)
    for i, n in enumerate((1, 2, 6, 0)):
        left, right = tanh(n)
        assert values[2 * i] * Q <= left <= right <= values[2 * i + 1] * Q
    assert values[8] <= wave(a) <= wave(b) <= values[9]
    assert values[10] <= wave(F(power(a, 1, 4), Q))
    assert wave(min(F(1), F(power(b, 1, 4) + 1, Q))) <= values[11]
    for x, y in [(hi, values[12]), (lo, values[13])]:
        if x is None:
            assert not y
        elif x == 0:
            assert y == F(1e30)
        else:
            eps = F(1, 10**15)
            assert y > 0 and (1 - eps) ** 2 <= x * y * y <= (1 + eps) ** 2


def coefficients(lo, hi, slow):
    a, b, tanh = terms(lo, hi, slow)
    u, _v = tanh(1)
    _h, k = tanh(2)
    t, w = tanh(6)
    m, _ = tanh(0)
    # Coefficients of 1,a,a² in the lower intercept in units 1/(10000 Q).
    p = (10000 * Q + 9182 * u - 482 * k + 313 * t, 4732 * m - 643 * k, -4292 * w)
    # The two required slope endpoints in basis a,a²,a³,a⁴,a^(19/12).
    za = wave(F(power(a, 1, 4), Q))
    zb = wave(min(F(1), F(power(b, 1, 4) + 1, Q)))
    low = (
        1648 * Q - ceil(14783 * wave(b) * Q / PLO),
        -ceil((11094 + 4933 * zb) * Q / PLO),
        520 * Q,
        floor(1436 * a * a * Q),
        -10686 * (power(b, 19, 24) + 1),
    )
    high = (
        1648 * Q - floor(14783 * wave(a) * Q / PHI),
        -floor((11094 + 4933 * za) * Q / PHI),
        520 * Q,
        ceil(1436 * b * b * Q),
        -10686 * power(a, 19, 24),
    )
    return p, low, high


@cache
def basis(n):
    rows = []
    for i in range(n + 1):
        x = F(i, n)
        h = [int(Q * x**j) for j in range(1, 5)]
        assert all(Q * x**j == v for j, v in enumerate(h, 1))
        rows.append((*h, power(x, 19, 12)))
    return list(itertools.pairwise(rows))


def inspect(data):
    mach = 16 * atan(F(1, 5)) - 4 * atan(F(1, 239))
    assert PLO + F(1, 10 * S) < mach < PHI - F(1, 10 * S)
    buf = BytesIO(data)

    def read(fmt):
        spec = struct.Struct("=" + fmt)
        return spec.unpack(buf.read(spec.size))

    scale = 10000 * Q * Q

    def scaled(z):
        num, den = z.as_integer_ratio()
        assert scale % den == 0
        return num * (scale // den)

    previous = F(0)
    old0 = old1 = F(-1)
    room = [scale] * 3
    count = 0
    for i in range(80):
        a, b, gain = map(F, read("ddf"))
        assert a == previous and a < b and 0 <= gain and gain**4 <= min(a, 1)
        previous = b
        assert a >= 1 or b <= 1
        slow = b <= 1
        coarse(a, None if i == 79 else b, slow, read("16d"))
        end = a
        for k in range(8):
            l, u, x0, x1, g = map(F, read("ddddf"))
            assert 0 <= l <= end < u and x0 <= l * l * (1 - F(9, 10**8))
            assert old0 <= x0 and old1 <= x1
            old0, old1 = x0, x1
            assert g >= 0 and g**4 <= min(1, l)
            assert (u <= 1 + F(1, 10**9)) == slow
            end = u
            inf = i == 79 and k == 7
            if inf:
                # The top markers are independent, never squared as real endpoints.
                assert u == b == F(1e30) and x1 == F(1e60) and x1 > 10**59
                assert l < 540000000000
            else:
                assert u * u * (1 + F(9, 10**8)) <= x1
            p, low, high = coefficients(max(l, a), None if inf else min(u, b), slow)
            for n in (128, 1024):
                P, A, B = (read(f"{n}f") for _ in range(3))
                for j, (v, w) in enumerate(basis(n)):
                    lp = (
                        p[0] * Q
                        + min(p[1] * v[0], p[1] * w[0])
                        + min(p[2] * v[1], p[2] * w[1])
                    )
                    la = (
                        min(low[0] * v[0], low[0] * w[0])
                        + low[1] * w[1]
                        + low[2] * v[2]
                        + low[3] * v[3]
                        + low[4] * (w[4] + 1)
                    )
                    hb = (
                        max(high[0] * v[0], high[0] * w[0])
                        + high[1] * v[1]
                        + high[2] * w[2]
                        + high[3] * w[3]
                        + high[4] * v[4]
                    )
                    delta = (lp - scaled(P[j]), la - scaled(A[j]), scaled(B[j]) - hb)
                    assert min(delta) >= 0, (i, k, n, j, delta)
                    for m in range(3):
                        room[m] = min(room[m], delta[m])
                    count += 1
        assert end >= b
    assert not buf.read(1) and count == 737280
    print("All 80 coarse records passed.")
    print(
        count,
        "fine records passed, minimum slack in billionths for P, Qa, Qb:",
        *[x * 10**9 // scale for x in room],
    )


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    p = argparse.ArgumentParser(description=__doc__)
    group = p.add_mutually_exclusive_group(required=True)
    group.add_argument("--lab", type=Path)
    group.add_argument("--read", type=Path)
    p.add_argument("--save", type=Path)
    args = p.parse_args()
    data = capture(args.lab) if args.lab else args.read.read_bytes()
    print("Table image", sha256(data).hexdigest(), flush=True)
    inspect(data)
    if args.save:
        with args.save.open("xb") as fp:
            fp.write(data)


if __name__ == "__main__":
    main()
