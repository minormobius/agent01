"""Positive controls for the chain at polar rays and singular folds."""

import subprocess
from fractions import Fraction as F
from math import ceil, isqrt
from tempfile import TemporaryDirectory

from star_chain import compile_checker
from star_grid import PI, S, atan
from star_price import Q, power


def controls():
    # pi and alpha=acos(1/3). Half-angle reduction puts the
    # arctangent argument below .18 in magnitude.
    p, q = F(PI, S), F(PI + 1, S)
    mach = 16 * atan(F(1, 5)) - 4 * atan(F(1, 239))
    assert p + F(1, 10 * S) < mach < q - F(1, 10 * S)
    y = isqrt(S * S // 2)
    z, w = F(y, S), F(y + 1, S)
    assert z * z < F(1, 2) < w * w
    a = p / 2 + 2 * atan((z - 1) / (z + 1)) - F(1, S)
    b = q / 2 + 2 * atan((w - 1) / (w + 1)) + F(1, S)
    assert F("1.23") < a < b < F("1.24") and 5 * b < 2 * p

    def slope(x):
        n = power(x, 19, 12)
        t = 1436 * x**4 + 1648 * x + 520 * x**3
        u = 14783 * x + 16027 * x * x
        low = (F(10686 * n, Q) - t + u / q) / 10000
        high = (F(10686 * (n + 1), Q) - t + u / p) / 10000
        assert high >= low > 0
        return low, high

    _, up = slope(F(1))
    down, _ = slope(F(1, 2))
    for k in (1, 2, 3):
        rays = [2 if i < 2 * k and not i % 2 else 1 for i in range(7)]
        n = 7 - 2 * k
        pole = (k - 2) * (q if k >= 2 else p) + n * b
        other = (7 - k) * p - 2 * n * b
        assert min(pole, other) > 0
        yield rays, ceil((7 + up * pole - down * other) * 10**6)
    yield [2, 1, 0, 0, 0, 0, 1], ceil((7 + up * (q - a) - down * 2 * a) * 10**6)


def check(exe):
    lines = []
    for rays, bound in controls():
        for sign in (1, -1):
            for k in range(7):
                box = [
                    str(sign * x * 500000000000)
                    for x in rays[k:] + rays[:k]
                    for _ in range(2)
                ]
                lines.append(" ".join([str(len(lines)), str(bound), *box]))
    payload = "\n".join([str(len(lines)), *lines]) + "\n"
    for mode in (0, 1, 2, 3, 4, 5):
        result = subprocess.run(
            [exe, "8", "56", "15", "500", str(mode)],
            check=False,
            input=payload,
            text=True,
            capture_output=True,
        )
        if result.returncode != 1 or result.stderr:
            raise RuntimeError(
                f"Unexpected verifier result {result.returncode} {result.stderr}"
            )
        rows = result.stdout.splitlines()
        assert len(rows) == len(lines) == 56
        assert sorted(int(r.split()[0]) for r in rows) == list(range(56))
        for row in rows:
            assert row.split()[1] == "OPEN", (mode, row)
        print("Mode", mode, "kept all", len(rows), "controls.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    with TemporaryDirectory() as tmp:
        check(compile_checker(tmp))
