"""Develop assigned descendants in a marked six-ring disk."""

from pathlib import Path
from itertools import combinations
from math import isqrt
import json
import sys

if not __debug__:
    raise RuntimeError("Run with assertions")
here = Path(__file__).resolve().parent
base = here.parents[1] / "lab/refit/bridges/complete"
sys.path.insert(0, str(base))
from verify_full import structure, geometry, clearance
from verify import dot, sub, cross
from disk import disk


def norm2(x):
    return dot(x, x)


def read(tag):
    return json.loads(
        (base / ("side_6" if tag == "C" else "side_6b") / "frame.json").read_text()
    )


def graph(t):
    links = [{} for i in range(1625)]
    for a, b, c in t[:2240]:
        for i, j, k in ((a, b, c), (b, c, a), (c, a, b)):
            assert j not in links[i]
            links[i][j] = k
    order = {}
    for i in range(617):
        d = links[i]
        a = [min(d)]
        for _ in range(6):
            a.append(d[a[-1]])
        assert len(set(a)) == len(d) == 7 and d[a[-1]] == a[0]
        order[i] = a
    return order


n, faces, h = disk(6)
order = graph(faces)


def tree(r, p, orient=1, H=5):
    rows = [[(r, p, 2)]]
    for _ in range(H):
        new = []
        for i, prev, count in rows[-1]:
            if i not in order:
                continue
            link = order[i]
            a = link.index(prev)
            for k in range(count):
                j = link[(a + orient * (3 + k)) % 7]
                new.append((j, i, 2 if k == count - 1 else 3))
        rows.append(new)
    return rows


def layers(rows):
    return [[i for i, p, b in row] for row in rows]


def sectors():
    out = {}
    for r, link in order.items():
        for p in link:
            pair = []
            for d in (1, -1):
                rows = layers(tree(r, p, d))
                assert len(set(sum(rows, []))) == sum(map(len, rows))
                pair.append(rows)
            assert (
                set(pair[0][4]) == set(pair[1][4])
                or max(len(row[4]) for row in pair) < 34
            )
            if len(pair[0][4]) == 34:
                out[r, p] = pair
    return out
