"""Verify the face inequality between 0.2479 and 1/4 with Paper 11's engine."""

from fractions import Fraction as F
from math import comb
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory

if not __debug__:
    raise RuntimeError("Run with assertions")
here = Path(__file__).resolve().parent
coeff = "1.092121 .029148 1.189325 1.635479 .710167".split()
a, b, c, d, e = map(F, coeff)
for rho in (0, 1):
    co = [0, a * rho, 0, b - c * rho, d, 0, -e]
    bern = [
        sum(co[k] * F(comb(i, k), comb(6, k)) for k in range(i + 1)) for i in range(7)
    ]
    assert 0 == min(bern) and max(bern) <= F(".955")
    print("Bernstein", rho, *map(str, bern), flush=True)
assert max(a, abs(a - c)) < F("1.1")
assert 3 * b + 3 * c + 4 * d + 6 * e < 20
# Final numerical consequences of the new exponent.
lam = F("2.61803398874989")
assert 2 * lam > 3 and (2 * lam - 3) ** 2 < 5
assert lam**10000 > F("48.53") ** 2479
for k, cap in [(2, ".06647"), (6, ".000000012")]:
    assert (F(7, 2) / lam**k) ** 10000 < F(cap) ** 2479

# Each pair of exponent nodes uses a single edge rule.
assert F("2.27") * (F(2485, 2479) - 1) ** 2 < 4 * F(".000005")
assert F("2.27") * (F(2500, 2485) - 1) ** 2 < F(".0004")
engine = (here.parent / "p11/cert.cpp").read_text()
old = "A1 = 1.013, A3 = .100, B3 = 1.107, A4 = 1.557, A6 = .705"
new = ", ".join(f"{k} = {v}" for k, v in zip(("A1", "A3", "B3", "A4", "A6"), coeff))
assert engine.count(old) == engine.count("a < 250000000") == 1
engine = engine.replace("a < 250000000", "a < 247900000")


def verify(source, nodes):
    with TemporaryDirectory() as tmp:
        path = Path(tmp)
        (path / "edge.cpp").write_text(source)
        run(
            [
                "g++",
                "-std=c++17",
                "-O3",
                "-ffp-contract=off",
                "-fopenmp",
                "-DQUARTER",
                "edge.cpp",
                "-o",
                "edge",
            ],
            cwd=tmp,
            check=True,
        )
        for u, v in nodes:
            res = run(
                ["./edge", str(u), str(v)],
                cwd=tmp,
                check=True,
                capture_output=True,
                text=True,
            ).stdout
            m, n, total, *counts = map(int, res.split())
            assert (
                m == u
                and n == v
                and len(counts) == 16
                and sum(counts) == total
                and min(counts) >= 32
            )
            print(res, end="", flush=True)


verify(engine.replace(old, new), [(247900000, 5000000), (248500000, 10000000)])
verify(engine, [(248500000, 1000000), (250000000, 400000000)])
