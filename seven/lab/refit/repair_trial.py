"""Extra screening of two repair sets. Run with python3 -S repair_trial.py.

Only a proper crossing at a forced reflection rejects a set. Absence of a
reported crossing is inconclusive. This screen does not solve joint placement.
"""

import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(root / "papers/p22"))

from remaining import B, D, cross, dot, norm2, obstacle, sub
from rim import patch, read
from verify22 import edges


def screen(y, selected, tri):
    x = [tuple(t * D // B for t in p) for p in y]
    known = [f for f in tri if not set(f) & selected]
    failures = {}
    tested = 0
    bars = edges(tri)
    for i in sorted(selected):
        links = sorted({v for e in bars if i in e for v in e} - selected)
        assert len(links) <= 3
        if len(links) < 3:
            continue
        tested += 1
        a, b, c = links
        n = cross(sub(y[b], y[a]), sub(y[c], y[a]))
        u, v = dot(sub(y[i], y[a]), n), norm2(n)
        assert v * 10**6 > B**4
        # Same strict bounds as the three-center test of P22 section 17.
        x[i] = tuple((t * v - 2 * u * j) * D // (B * v) for t, j in zip(y[i], n))
        changing = [f for f in tri if i in f and set(f) & selected == {i}]
        try:
            hit = obstacle(x, changing, known)
        except ValueError as err:
            if str(err) != "no proper crossing":
                raise
        else:
            assert set(hit) & selected == {i}
            failures[i] = hit
    return tested, failures


if __name__ == "__main__":
    Y, _, _, _, _, tri, _ = patch()
    first = set(read("repair")["solution"])
    trial = set(json.loads((root / "explore/trial.json").read_text()))
    assert len(first) == 52 and len(trial) == 53
    for s, expected in [(first, [[], [692], [692], [666, 692]]), (trial, [[]] * 4)]:
        for m, y, want in zip("ABCD", Y, expected, strict=True):
            tested, bad = screen(y, s, tri)
            print(len(s), m, tested, "individual reflections, proper crossings", bad)
            assert sorted(bad) == want
