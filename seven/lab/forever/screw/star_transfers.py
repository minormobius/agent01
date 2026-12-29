"""Check the exact edge cancellation of the second V, W and E payments."""

import argparse
import json
from fractions import Fraction as F
from gzip import decompress
from hashlib import sha256
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
DIGEST = {
    "V": "7828f21057099ad950c5c62e4455f0529f91ab8bffe59b154b00e9970c7156fa",
    "W": "4e0f2e696d146973517583daa68f11b2429885edbfdb2df62b4cfe955e6f88d4",
    "E": "b33a628d1f5d4f8f7d9d61c96e1787f6fd9517788ac6de1aae36d82a09319379",
    "rows": "a50818b755af6e3201b1d2d9d6a36d7ee9f200462b7688a0c515cfd2bfcf0778",
}
SOURCE = "04c2153cbdda4697016be9f44956dc8563a7081f0a0896693c1d82fd9e4d77cf"
# Constants in the rule, written as a + b*rho, with rho^2=3*rho-1.
FLOW = {
    "V": [(0, 0), (0, 0), (0, -2)],
    "W": [(0, 0), (0, -1), (-2, 0)],
    "E": [(0, 0), (-2, 1), (-2, 2), (1, -3)],
}
ROLES = {"V": [0, 1, 2, 1, 0], "W": [0, 1, 2, 2, 1, 0, 0], "E": [0, 1, 2, 1, 0, 3, 3]}
# Each pair consists of the outward and return kinds in the indicated rows.
PAIRS = [(("V", 1), ("W", 2)), (("V", 2), ("E", 2)), (("W", 1), ("E", 1))]
B = {
    1: 10686,
    3: -1436,
    4: -1648,
    5: -520,
    6: 9182,
    10: -482,
    14: 313,
    27: 4732,
    29: -643,
    32: -4292,
    37: -14783,
    39: -11094,
    41: -4933,
}
# Index in a single 177-column fit vector, in the order read by rule().
COLUMNS = [*range(74), *range(108, 150), *range(74, 86), *range(150, 177)]


def parity(i):
    # Change in the feature under height sign reversal and reciprocal speed.
    return -1 if i < 74 or 116 <= i < 128 or 149 <= i < 155 else 1


def degree(i):
    if i < 42:
        return 1 - i % 2
    if i < 74:
        return i % 2
    if i < 116:
        return int(i >= 95)
    return 2


def exact_flow(kind, k, c):
    s = 10**22
    r = isqrt(5 * s * s)
    assert r * r < 5 * s * s < (r + 1) ** 2
    a, b = FLOW[kind][k]
    for z in [r, r + 1]:
        value = a + b * F(3 * s - z, 2 * s)
        assert abs(c - value) < F("2e-16")
        assert abs(F.from_float(float(c)) - value) < F("3e-16")


def read(kind, text):
    fields = {}
    for line in text.splitlines():
        tag, *args = line.split()
        if tag in ["RAY", "MIR"]:
            key = (tag,)
            v = list(map(int, args))
        elif tag in ["Z", "P", "F"]:
            key = (tag, *map(int, args))
            v = True
        else:
            assert tag in ["B", "C", "M"]
            key = (tag, *map(int, args[:-1]))
            v = F(args[-1])
        assert key not in fields
        fields[key] = v
    roles = fields.pop(("RAY",))
    assert roles == ROLES[kind]
    u, v = fields.pop(("MIR",))
    assert (u, v) == (1, 4 if kind == "W" else 3)
    assert all(a == roles[(u + v - i) % len(roles)] for i, a in enumerate(roles))
    if kind == "V":
        for key in [("Z", 0), ("F", 0), ("F", 4), ("P", 0, 1), ("P", 4, 3)]:
            assert fields.pop(key)
    for i, z in B.items():
        assert fields.pop(("B", i)) == F(z, 10000)
    matrices = {}
    for k in range(len(FLOW[kind])):
        c = fields.pop(("C", k))
        exact_flow(kind, k, c)
        m = [fields.pop(("M", k, i), F(0)) for i in range(155)]
        matrices[kind, k] = m
        if (kind, k) not in [end for pair in PAIRS for end in pair]:
            assert not any(m)
        # Absolute sums for exact P + Q*theta + C*theta^2 on legal inputs.
        pi = F("3.141")
        bounds = [abs(1 + c) + F("1.9644") + F("3e-16"), F("2.5"), F(0)]
        for i, x in enumerate(m):
            h = degree(i)
            bounds[h] += abs(x) / pi**h
        assert all(
            x < y for x, y in zip(bounds, map(F, ["5.6", "3.8", ".28"]), strict=True)
        )
        assert sum(x * F("3.15") ** h for h, x in enumerate(bounds)) < 19
    assert not fields
    return matrices


def check(lab=None):
    data = json.loads(decompress((HERE / "star_transfers.json.gz").read_bytes()))
    assert data.keys() == DIGEST.keys()
    for name, digest in DIGEST.items():
        raw = data[name].encode()
        assert sha256(raw).hexdigest() == digest
        if lab:
            path = lab / (
                "forever/pay/rows.json" if name == "rows" else f"sheets/row_{name}.rule"
            )
            assert path.read_bytes() == raw
    if lab:
        assert sha256((lab / "corner_row.cpp").read_bytes()).hexdigest() == SOURCE
    fit = json.loads(data["rows"], parse_float=F)
    coeff = fit["c"]
    assert fit["menu"] == "LOSEQ" and len(coeff) == 533 and coeff[-2:] == [0, 0]
    assert sorted(COLUMNS) == [*range(86), *range(108, 177)]
    assert sum(abs(B[i]) for i in (6, 10, 14, 27, 29, 32)) == 19644
    assert (
        sum(abs(B[i]) for i in (1, 3, 4, 5))
        + sum(abs(B[i]) for i in (37, 39, 41)) / F("3.141")
    ) < 25000
    matrices = {}
    for row in "VWE":
        matrices.update(read(row, data[row]))
    populated = []
    for j, (forward, reverse) in enumerate(PAIRS):
        a, b = matrices[forward], matrices[reverse]
        x, y = FLOW[forward[0]][forward[1]]
        u, v = FLOW[reverse[0]][reverse[1]]
        assert x + u == -2 and y + v == 0
        w = coeff[177 * j : 177 * (j + 1)]
        assert not any(w[86:108])
        for i, column in enumerate(COLUMNS):
            # The decimal rule coefficients, considered as rationals, cancel exactly.
            assert a[i] + parity(i) * b[i] == 0
            assert parity(i) == (1 if 108 <= column < 171 else -1)
            assert float(w[column]) == float(a[i])
        nonzero = sum(z != 0 for z in a)
        print(forward[0] + reverse[0], nonzero, "active, all 155 columns cancel.")
        populated.append(nonzero)
    assert populated == [23, 17, 33]
    print(
        "All 73 nonzero pairs cancel. Exact flow replacement costs below 2e-16 per ray."
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--lab", type=Path, help="compare with seven/lab at 3b2dd80d")
    check(p.parse_args().lab)
