"""Ball scores on the full six-ring disk in the two frames, with correction slack."""

import json
from pathlib import Path
from fractions import Fraction as F
from math import isqrt
from collections import Counter

if not __debug__:
    raise RuntimeError("Enable assertions")
here = Path(__file__).resolve().parent
source = here.parents[1] / "lab/refit/bridges/complete"
cases = [
    ("C", "side_6", 6, 413, 1092, 8906, 9100),
    ("D", "side_6b", 3, 402, 654, 21778, 22300),
]
L = F(38196601125010, 10**14)
H = L + F(1, 10**14)


def graph(data):
    adj = [set() for _ in range(1625)]
    for a, b, c in data["T"][:2240]:
        for i, j in ((a, b), (b, c), (c, a)):
            adj[i].add(j)
            adj[j].add(i)
    return adj


def levels(adj, r, n=7):
    d = {r: 0}
    q = [r]
    for j in q:
        if d[j] < n:
            for i in adj[j]:
                if i not in d:
                    d[i] = d[j] + 1
                    q.append(i)
    return d


def scores(adj, v):
    r0 = levels(adj, 0)
    counts = [1, 7, 21, 56, 147, 385, 1008]
    assert sorted(Counter(r0.values()).values()) == counts
    s = [sum(a * a for a in w) for w in v]
    # The exact tangent differs by less than 10^-71 per component.
    err = 10**380
    assert all(t > 10**412 for t in s)
    for j in range(29):
        d = levels(adj, j)
        for n in range(6, 8):
            if r0[j] + n - 2 > 6:
                continue
            ball = {i: n - h for i, h in d.items() if h <= n - 2}
            assert len(ball) == sum(counts[: n - 1])
            lo = max(F(s[i] - err) / H ** (8 * k) for i, k in ball.items())
            hi = max(F(s[i] + err) / L ** (8 * k) for i, k in ball.items())
            for r, h in d.items():
                if h == n:
                    yield n, r0[r] < 6, j, r, lo / (s[r] + err), hi / (s[r] - err)


def scan(data):
    rank = Counter()
    for n, full, j, r, lo, hi in scores(graph(data), data["V"]):
        assert not lo <= F(7, 2) ** 8 <= hi
        rank[n, full, hi < F(7, 2) ** 8] += 1
    for n in (6, 7):
        for full in (True, False):
            a, b = rank[n, full, True], rank[n, full, False]
            if a + b:
                print(n, "full" if full else "rim", a, "passes in", a + b)


def replay():
    assert L * L - 3 * L + 1 > 0 > H * H - 3 * H + 1
    for tag, folder, center, parent, child, *_ in cases:
        data = json.loads((source / folder / "frame.json").read_text())
        assert data["Q"] == 10**220
        print("Frame", tag)
        for file in (None, tag):
            if file:
                data["V"] = json.loads((here / (file + ".json")).read_text())
            print("Refit" if file else "Original")
            scan(data)
            adj = graph(data)
            assert (
                parent in adj[child] and len(adj[parent]) == 7 and len(adj[child]) < 7
            )
            checked = 0
            for n, full, j, r, lo, hi in scores(adj, data["V"]):
                if j != center or (n, r) not in ((6, parent), (7, child)):
                    continue
                k = int(lo * 10**32)
                for _ in range(3):
                    k = isqrt(k)
                assert F(k, 10000) ** 8 < lo <= hi < F(k + 1, 10000) ** 8
                print(
                    "center",
                    center,
                    "root",
                    r,
                    "depth",
                    n,
                    "score in ten-thousandths between",
                    k,
                    "and",
                    k + 1,
                )
                assert bool(file) == (hi < F(7, 2) ** 8)
                checked += 1
            assert checked == 2


if __name__ == "__main__":
    replay()
