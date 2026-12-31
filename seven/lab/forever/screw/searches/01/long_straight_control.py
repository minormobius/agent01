"""Radius-three discrete control. There is no coordinate claim."""

from collections import Counter
from pathlib import Path
import json
from long_straight_orbits import V, edge, marks, examples, read, key, letters, long_arc


def disk(radius=3):
    t = [list(range(1, 8))] + [[0] for i in V]
    front = list(range(1, 8))
    for _ in range(radius):
        start = len(t)
        new = []
        for i, v in enumerate(front):
            left = front[i - 1]
            right = front[(i + 1) % len(front)]
            tip = len(t)
            t.append([v, left])
            new.append(tip)
            for j in range(3 - len(t[v])):
                new.append(len(t))
                t.append([v])
            t[v] = [
                right,
                *t[v],
                left,
                *range(tip, len(t)),
                len(t) if right != front[0] else start,
            ]
        front = new
    return t[: front[0]]


def verify():
    t = disk()
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    hits = set.union(*examples(read()))
    assert len(data) == len(t) == 85
    freq = Counter()
    corners = {}
    for v, (L, h, x) in enumerate(data):
        L = tuple(map(tuple, L))
        assert len(h) == len(x) == len(t[v]) == 7 and set(h) <= {-1, 1}
        assert len(L) <= 8 and key(L, h) in hits
        freq[len(L)] += 1
        for j, u in enumerate(t[v]):
            assert x[j] in range(4) and (x[j] > 0) == (j in marks(L))
            k = (j + 1) % 7
            if h[j] == h[k]:
                # Necessary product thresholds for the four angle intervals.
                if edge((j - 1) % 7, (j + 2) % 7) in L:
                    assert x[j] + x[k] >= 3
                else:
                    assert x[j] + x[k] <= 3
            if u >= len(t):
                continue
            assert t[u][(t[u].index(v) + 1) % 7] == t[v][j - 1]
            arc = {d for d in (-1, 1) if long_arc(L, h, j, d)}
            corners[v, u] = h[j], x[j], letters(L)[j], arc
    for (v, u), (h, x, c, arc) in corners.items():
        g, y, b, other = corners[u, v]
        assert (g, y) == (h, x)
        assert c + b in ("aa", "bb", "bc", "cb")
        assert not arc.intersection(other)
    print(
        "vertices, internal edges, counts by long chords",
        len(t),
        len(corners) // 2,
        sorted(freq.items()),
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
