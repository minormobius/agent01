"""Check the implication with rational endpoints, then probe the pinned feature reader."""

from decimal import Decimal as D, getcontext
from fractions import Fraction as F

import numpy as np
import json
from pathlib import Path
import importlib.util

getcontext().prec = 32


def comparison(q, r):
    # q > 7-(1-6r) sqrt(5) iff the gap below is positive.
    q, r = F(q), F(r)
    assert q < 7 and r < F(1, 6)
    gap = 5 * (1 - 6 * r) ** 2 - (7 - q) ** 2
    print(q, r, "signed squared gap", gap)
    return gap > 0


assert not comparison("5.38", ".046")
assert not comparison("5.38108678429", ".046")
assert comparison("5.38108678430", ".046")
assert comparison("5.382", ".046")
assert comparison("5.54", ".057")
for x in ("5.38", "5.382", "5.389", "5.54"):
    print("q", x, "R floor %.10f" % ((D(x) - 7 + D(5).sqrt()) / (6 * D(5).sqrt())))


def features(f):
    # Exact geometry of the polar pair is given in the note.
    b = np.array((1.0, 0.0, 0.0))
    h = np.sqrt(3) / 2
    p, n = np.array((0.5, h, 0.0)), np.array((0.5, 0.0, -h))
    U, V = b.copy(), np.array((1.0, -1.0, 1.0))
    for Y, W, N in [
        (p, np.array((1 + h, -0.5, 0)), np.cross(b, p)),
        (n, np.array((1 + h, 0, 0.5)), np.cross(n, b)),
    ]:
        assert min(N @ v for v in (U, V, W)) >= 0
        assert max(abs((V - U) @ b), abs((W - U) @ Y), abs((W - V) @ (Y - b))) < 1e-14

    def test(U, V):
        left, _ = f.edge(b, p, n, U, V, True)
        right, _ = f.edge(-b, n - b, p - b, V, U, True)
        return left + right

    raw = test(U, V)
    assert len(raw) == 112
    print("raw polar reversal, maximum feature residual %.12f" % np.max(abs(raw)))
    assert abs(np.max(abs(raw)) - np.pi / 2) < 1e-12
    for e in json.loads(Path("rule.json").read_text())["uniform"]:
        lo = min(f.uniform(x, e["s"], e["c"])[0] for x in e["stars"])
        print(
            "s", e["s"], "raw polar k+k' %.10f, stored minimum %.10f" % (raw @ np.array(e["c"]), lo)
        )
    # The two incident leans at the pole have equal value under the half-jump rule.
    assert abs((np.pi / 2 - np.pi) - 2 * np.arctan2(-h, h)) < 1e-14
    for u, v in (
        ([1.0, -1.0, 1.0], [1.0, -1.0, 1.0]),
        ([1.0, -0.4, 1.0], [1.0, -1.0, 0.4]),
        ([1.0, -2.0, 1.0], [1.0, -1.0, 1.0]),
        ([0.0, -1.0, 1.0], [0.0, -3.0, 1.0]),
    ):
        assert np.max(abs(test(np.array(u), np.array(v)))) < 1e-12
    print("nonpolar controls, including ties and zero height, pass")


if __name__ == "__main__":
    spec = importlib.util.spec_from_file_location("pinned", Path("rule_check.py"))
    f = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(f)
    features(f)
