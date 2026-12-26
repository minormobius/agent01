"""Rebuild labeled fans using only parent counts. Replay the five rules as strings."""

import sys
from pathlib import Path
from itertools import pairwise
from collections import defaultdict

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-b90c4bd034ebf"))
from paths import S, T  # noqa: E402
from four import core, D, data, dot, sub  # noqa: E402,F401
from geometry import cross  # noqa: E402,F401

rings = [[0], list(range(1, 8))]
faces = [(0, i, 1 + i % 7) for i in rings[1]]
parents = {i: {0} for i in rings[1]}
fans = {}
private = {}
for r in range(1, 6):
    rim = rings[-1]
    start = max(rim) + 1
    ptr = start + len(rim)
    new = []
    for k, i in enumerate(rim):
        left = start + (k - 1) % len(rim)
        h = start + k
        parents[h] = {i, rim[(k + 1) % len(rim)]}
        faces.append((i, h, rim[(k + 1) % len(rim)]))
        count = 3 - len(parents[i])
        private[i] = list(range(ptr, ptr + count))
        for j in private[i]:
            parents[j] = {i}
        ptr += count
        fans[i] = [left, *private[i], h]
        faces.extend((i, a, b) for a, b in pairwise(fans[i]))
        new.extend(fans[i][:-1])
    rings.append(new)
assert list(map(len, rings)) == [1, 7, 21, 56, 147, 385, 1008]
assert set(map(frozenset, T)) == {frozenset(f) for f in faces if max(f) < 85}
link = defaultdict(dict)
for a, b, c in faces:
    for i, j, k in ((a, b, c), (b, c, a), (c, a, b)):
        assert j not in link[i]
        link[i][j] = k
adj = {i: set(link[i]) | set(link[i].values()) for i in range(1625)}
assert all(set(link[i]) == adj[i] and len(adj[i]) == 7 for i in range(617))
layer = {i: d for d, L in enumerate(rings) for i in L}
runs = [("S", list(range(1, 6)))]
old = set(range(6))
words = dict(T="AABAABAABAABAA", V="AAB", U="AB", W="AAB", X="AABA", Y="ABA")
rules = dict(S="T", T="V.U..X...u.u...u.u...u.v", V="W..u", U="X", W="V.Y", X="V.U.v", Y="V.v")
for depth in range(2, 5):
    nxt = []
    for symbol, row in runs:
        rule = rules[symbol.upper()]
        if symbol.islower():
            rule = rule[::-1].swapcase()
        seq = [x for i in row for x in fans[i][1:]][:-1]
        for token in rule:
            if token != ".":
                n = len(words[token.upper()])
                group = seq[:n]
                assert len(group) == n
                assert all(layer[i] == depth for i in group)
                assert old.isdisjoint(group)
                nxt.append((token, group))
                old.update(group)
            else:
                n = 1
            seq = seq[n:]
        assert not seq
    runs = nxt
assert old & set(range(85)) == S and len(old) == 84
