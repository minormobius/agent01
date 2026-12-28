"""Exact numerical checks for intervals.md. Uses only Python 3.10+."""

import subprocess
import sys
from fractions import Fraction as F
from math import isqrt
from pathlib import Path


def check():
    # Angular bound |phi - 2 pi/7| + .938 (|T|+|U|).
    pi_hi = F(22, 7)
    k = F(938, 1000)
    assert (1 + k) * pi_hi < 10
    # For 0 < eta < 1 use 1-eta <= exp(-eta) and exp(eta) <= 1/(1-eta).
    eta = F(1, 10**7)
    eps = eta / (1 - eta)
    delta = F(1, 10**5)
    lower = delta * (1 - eta) - 10 * eps
    upper = k * pi_hi * eps / 2
    assert lower > upper
    print("Face lower coefficient >=", lower, "edge upper coefficient <=", upper)
    # Direct substitution of s=1 in the isolation bound.
    scale = 10**10
    t, u = (F(isqrt(n * scale**2), scale) for n in (2, 3))
    d_lo = (2 * t - u - F(1, scale)) / 8
    d_hi = (2 * t + F(2, scale) - u) / 8
    q = F(2, 3)
    assert 0 < d_lo < d_hi < q
    r_lo = 2 * (q - d_hi)
    b_lo = (d_lo + r_lo * q) / (1 + r_lo)
    assert b_lo / (2 + b_lo) > F(1699, 10000)
    print("Full lists, exponent one, off-line fraction > 16.99%.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check()
    if sys.argv[1:] == ["--paper7"]:
        # The source tree has the standalone certificate alongside the zip.
        p = Path(__file__).resolve().parents[3] / "papers" / "p7" / "check.py"
        subprocess.run([sys.executable, "-BS", str(p)], check=True)
