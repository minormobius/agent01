"""Audit tables and exact rational budget arithmetic. Run with --run to repeat all boxes."""

import sys
import subprocess
import os
import tempfile
from fractions import Fraction as Q
from collections import Counter
from math import comb, factorial
from pathlib import Path

assert __debug__
here = Path(__file__).resolve().parent
face = here.parent / "c-0ee8de8993028"


def checks():
    eps = Q(1, 2**53)

    def g(n):
        return n * eps / (1 - n * eps)

    def atanh_tail(z, j):
        return 2 * z**j / j / (1 - z * z)

    z = Q(".501")
    old_angle = 28 * eps + z**57 / 57 + g(150) * z / (1 - z * z)
    z = Q(".334")
    old_log = 9 * eps + atanh_tail(Q(1, 3), 41) + g(110) * 2 * z / (1 - z * z)
    assert old_log < Q("2e-14") and old_angle < Q("1e-13")
    old_b = Q("1.01") * old_log + 100 * eps
    assert old_b < Q("5e-14")
    old_exp = 2 * old_b + (3 * Q(".71") ** 21 / factorial(21) + g(65) * 3) / Q(".49")
    assert old_exp < Q("1e-12")
    z = Q(".2")
    angle = 4 * (18 * eps + z**25 / 25 + g(55) * z / (1 - z * z)) + 20 * eps
    z = Q(".172")
    log = 9 * eps + atanh_tail(z, 23) + g(55) * 2 * z / (1 - z * z)
    # Budget for 8*b relative to exact log after extracting 2^j.
    re = Q("3.01") * log + 200 * eps
    # Relative error on exp(b), and through three squarings.
    p = (2 * Q(".18") ** 13 / factorial(13) + g(40) * Q("1.2")) / Q(".83")
    err = (1 + 2 * re) * (1 + p) ** 8 * (1 + eps) ** 7 - 1
    assert angle < Q("4e-14") and err < Q("3e-13")
    print("angle, log, reduced exponent (before 1/8 for Astra), power")
    for row in [(old_angle, old_log, old_b, old_exp), (angle, log, re, err)]:
        print(*(format(float(x), ".5g") for x in row))
    # The height tail. 0.867/Q bounds A, all three rules share the derivative bound.
    T = Q(4096)
    A = Q(".867") / T
    assert Q(".867") ** 2 > Q(3, 4)
    assert Q("1.73") * T * T / (T * T + Q("4.5")) > Q("1.7")
    assert (1 - Q(1, 6) + Q(1, 120)) / (1 - Q(1, 2) + Q(1, 24) - Q(1, 720)) < Q("1.7")
    assert 99 * (Q("0.75") + Q("1.5") ** 2) < T * T
    assert Q("1.013") + 20 * A * A < 2
    # F1 nonlinear terms at a slower end. sqrt(A)<.015
    assert A < Q(".015") ** 2
    assert Q(".862") + Q("1.5") * Q(".29") * Q(".015") + 2 * A + 2 * A**2 + 2 * A**5 < 2
    lower = (
        Q(".99") * (1 - 2 * Q("3.142") / 7 - Q(".023")) / 4 - 3 * (1 + A) / T - 4 * Q("3.142") * A
    )
    assert lower > Q(".016")
    print("height derivative lower", float(lower))


def bound(rule):
    # F1 in y=sqrt(x), all others in x
    coeff = {
        1: {2: 862, 3: -290, 4: 975, 6: -921, 12: 312},
        2: {1: 910, 3: 732, 4: 594, 6: -352},
        3: {1: 1013, 3: 100, 4: 1557, 6: -705},
    }[rule]
    values = []
    for rho in (0, 1):
        c = coeff.copy()
        if rule == 1:
            c[2] *= rho
            c[6] *= rho
        else:
            c[1] *= rho
            c[3] -= rho * (1000 if rule == 2 else 1107)
        n = max(c)
        for j in range(n + 1):
            values.append(sum(Q(f * comb(j, k), 1000 * comb(n, k)) for k, f in c.items()))
    print("rule", rule, "Bernstein", min(values), max(values))
    B = max(map(abs, values))
    assert B == Q({1: 997, 2: 974, 3: 952}[rule], 1000)
    C = Q("2.31" if rule == 1 else "2.27")
    assert 2 * (Q(5, 7) + 2 * B) * Q("3.142") / Q("2.718") ** 2 < C
    return C


def coverage(rows):
    assert Counter(i for i, _, _ in rows) == {1: 10, 2: 16, 3: 3}
    assert len(set(rows)) == len(rows)
    for kind in (1, 2, 3):
        pairs = [(Q(x, 10**9), Q(y, 10**12)) for i, x, y in rows if i == kind]
        if kind == 1:
            assert pairs[0][0] == Q(8, 25) and pairs[-1][0] == 1
        if kind == 2:
            assert (
                pairs[:2] == [(Q(".259464695"), Q("5e-12")), (Q(".261165890"), Q(".001000000010"))]
                and pairs[-1][0] == 1
            )
        if kind == 3:
            assert pairs == [(Q(s, 1000), Q(".0004")) for s in (250, 255, 260)]
            assert pairs[-1][0] > Q(".259464695")
        C = bound(kind)
        ratios = []
        for j, ((a, m), (b, n)) in enumerate(zip(pairs, pairs[1:])):
            eta = Q(".001") if kind == 1 or (kind == 2 and j > 0) else Q(0)
            A, B = m - eta, n - eta
            assert a < b and min(A, B) > 0 and max(m, n) <= Q(".023")
            loss = C * (b / a - 1) ** 2
            q = loss - A - B
            assert q < 0 or q * q < 4 * A * B
            ratios.append(float(loss) / (float(A) ** 0.5 + float(B) ** 0.5) ** 2)
        print("intervals", len(ratios), "largest chord ratio (display)", max(ratios))


def read(path):
    return [tuple(map(int, row.split())) for row in path.read_text().splitlines()]


checks()
inputs = read(here / "points.txt") + read(face / "points.txt")
coverage(inputs)
counts = read(here / "counts.txt") + read(face / "counts.txt")
assert len(counts) == len(inputs)
for key in (1, 2, 3):
    pts = [r for r in counts if r[0] == key]
    print(
        "rule",
        key,
        "boxes",
        sum(r[3] for r in pts),
        "frozen",
        sum(r[6] for r in pts),
        "max depth",
        max(r[7] for r in pts),
    )
for inp, result in zip(inputs, counts):
    rule, x, y, n, d, m, f, depth = result
    assert inp == (rule, x, y) and n + 1024 == 2 * (d + m) and 0 < f <= n and 0 < depth <= 236

if sys.argv[1:] == ["--run"]:
    with tempfile.TemporaryDirectory() as w:
        exe = Path(w) / "test"
        subprocess.run(
            [
                "g++",
                "-O3",
                "-std=c++17",
                "-ffp-contract=off",
                "-fno-math-errno",
                "-fopenmp",
                str(here / "alternative.cpp"),
                "-o",
                str(exe),
            ],
            check=True,
        )
        os.environ.setdefault("OMP_NUM_THREADS", "4")
        for inp, expected in zip(inputs, counts):
            row = subprocess.check_output([str(exe), *map(str, inp)], text=True)
            current = tuple(map(int, row.split()))
            assert current[:3] == inp and len(current) == 8
            assert current[3] + 1024 == 2 * (current[4] + current[5])
            print(
                row.strip(),
                "same counts" if current == expected else "different subdivision",
                flush=True,
            )
else:
    assert len(sys.argv) == 1
    print("Arithmetic and recorded totals only. Use --run for endpoint proofs.")
