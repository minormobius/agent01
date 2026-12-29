"""Exact checks of the cut deficit, averaging and orbit peak in rank_escape.md."""

from fractions import Fraction
from itertools import product
from pathlib import Path
from random import Random
from subprocess import run
from sys import executable

from rank import surface

DEN = 1000000
PAY = 4764940
CUT = 7 * DEN - PAY


def finite():
    assert CUT == 2235060 and CUT**2 < 5 * DEN**2
    # Defect lower bound > 75 per million.
    assert (DEN - 6 * 75) ** 2 * 5 > CUT**2
    edges, _, _ = surface()
    loose = 0
    best = 0
    deletions = 0
    for row in product((0, 1), repeat=12):
        boundary = sum(row[i] != row[j] for i, j in edges)
        loss = CUT * sum(row) - DEN * boundary
        assert loss == 2 * DEN * sum(row[i] * row[j] for i, j in edges) - PAY * sum(row)
        loose += loss > 0
        best = max(best, loss)
        for i, bit in enumerate(row):
            if bit:
                d = sum(row[x + y - i] for x, y in edges if i in (x, y))
                assert 2 * DEN * d - PAY <= CUT + 7 * DEN
                deletions += 1
    assert best == 12 * CUT
    print("4096 sets, positive deficits", loose, "maximum", Fraction(best, DEN))
    print("Vertex removals", deletions)
    rng = Random(37901)
    for _ in range(512):
        rows = [[rng.randrange(20) for _ in range(7)] for _ in range(12)]
        mass = list(map(sum, rows))  # 7 times the vertex means
        variation = sum(abs(mass[x] - mass[y]) for x, y in edges)
        levels = 0
        for j in range(1, max(mass) + 1):
            size = sum(x >= j for x in mass)
            out = sum((mass[x] >= j) != (mass[y] >= j) for x, y in edges)
            levels += CUT * size - DEN * out
        assert levels == CUT * sum(mass) - DEN * variation
        assert levels <= best * max(mass)
        paired = 2 * sum(
            min(a, b) for x, y in edges for a in rows[x] for b in rows[y]
        )
        assert DEN * paired <= 7 * (PAY * sum(mass) + levels)
        assert max(mass) <= 7 * max(map(max, rows))
    print("512 weighted cuts and 49-move averages")
    for weights in product(range(6), repeat=5):
        if not (total := sum(weights)):
            continue
        peak = max(weights)
        for k in range(1, 10):
            large = sum(w for w in weights if w * 10 >= k * total)
            assert 10 * peak <= k * total + 10 * large
    print("7775 orbit mass arrays, 9 thresholds each")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    finite()
    source = Path(__file__).resolve().parents[3] / "papers/p2/proof.py"
    run([executable, "-BS", source], check=True)
