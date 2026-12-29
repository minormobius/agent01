"""Exact constant checks and finite collar checks for tail.md. No dependencies."""

from collections import Counter
from fractions import Fraction as Q
from pathlib import Path

from strip import build, topology


def margins():
    nodes = Path(__file__).resolve().parents[3] / "papers/p11/nodes.txt"
    data = [tuple(map(Q, row.split())) for row in nodes.read_text().splitlines()]
    assert len(data) == 16 and data[-1] == (1, Q(".023"))
    assert data[0][0] == Q(".259464695") and data[0][1] > 0
    assert data[1][0] == Q(".261165890") and data[1][1] > Q(".001")
    goal = Q(".0001")
    assert Q(".0004") - goal > Q("2.27") * Q(".02") ** 2 / 4
    # Only the portion from s=.26 of the first chord is used.
    left, right = data[0][0], data[1][0]
    t = (Q(".26") - left) / (right - left)
    cost = Q("2.27") * ((right - left) / left) ** 2
    assert 0 < t < 1 and cost < 12 * goal
    # This lower bound increases throughout [t,1].
    assert -3 * goal + 12 * goal * t - cost * t * (1 - t) > 0
    for (left, a), (right, b) in zip(data[1:], data[2:]):
        # Paper 11's remaining chords, using no square root.
        assert left < right
        a -= Q(".001")
        b -= Q(".001")
        assert min(a, b) > 0
        error = Q("2.27") * ((right - left) / left) ** 2
        assert error < a + b or (error - a - b) ** 2 < 4 * a * b
    print("face margins 1/10000 throughout, 23/1000 at one")


def contraction():
    pi = Q(22, 7)  # upper bound
    eps, delta = Q(1, 10**7), Q(1, 10**6)
    assert 1 / (1 - 2 * eps) < 1 + delta  # dominates exp(2 eps)
    assert (Q(5, 7) + Q(".974")) * pi < 6
    assert (Q(6, 7) + Q(".974") + 7 * delta) * pi < 6
    assert 24 + 3 * pi * (1 + delta) < 34
    for eta, c, ratio in [
        (Q(".0001"), Q(".0006"), Q(".99991")),
        (Q(".023"), Q(".16"), Q(".975")),
    ]:
        assert 7 * (eta - 7 * delta) - 7 * pi * delta > c
        assert 6 / (6 + c) < ratio < 1
    assert 4 * Q(".99991") ** 19999 < 1
    assert Q(19999, 20000) <= 4 * Q(".24999") < 1
    print("contractions 99991/100000 and 39/40, Holder step through 24999/100000")


def collar(width=8):
    faces, rows = build(width)
    depths = topology(width, faces, rows)
    counts = Counter(depths)
    assert [counts[r] for r in range(width + 1)] == [1, 2, 5, 13, 34, 89, 233, 610, 1597]
    ancestors = [{0}]
    for v, parents in enumerate(rows[1:], 1):
        sites = {i + j for p, j in parents if depths[p] < depths[v]
                 for i in ancestors[p]}
        assert len(sites) in (1, 2) and max(sites) - min(sites) in (0, 2)
        ancestors.append(sites)
    children = [set() for _ in rows]
    outer = Counter()
    lateral = Counter()
    for face in faces:
        sites = {i + j for v, j in face for i in ancestors[v]}
        assert max(sites) - min(sites) <= 2
        for k, (v, j) in enumerate(face):
            u, i = face[k - 1]
            t, _ = face[k - 2]
            if depths[v] < depths[u]:
                children[v].add((u, i - j))
            if depths[v] < depths[t] or depths[v] < depths[u]:
                outer[v] += 1
            if depths[v] == depths[u] < depths[t]:
                lateral[v] += 1
                lateral[u] += 1
    assert outer[0] == 4 and len(children[0]) == 3
    for v, depth in enumerate(depths):
        if depth < width:
            assert outer[v] in (4, 5)
            assert lateral[v] == 2 and len(children[v]) == outer[v] - 1
    print("ancestor and boundary checks, collar populations", sorted(counts.values()))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    margins()
    contraction()
    collar()
