"""Finite checks of two-way refinement and gap transport in cuts.md."""

from itertools import pairwise, permutations


def runs(order):
    """Greedy disjoint monotone intervals, with either direction permitted."""
    labels = [0]
    start = 0
    for i in range(1, len(order)):
        if i > start + 1 and (order[i] > order[i - 1]) != (order[i - 1] > order[i - 2]):
            start = i
        labels.append(labels[-1] + (start == i))
    return labels


def refine(p, q):
    # One pair of ambient orders, p the bijection and q its inverse.
    # In the geometric application the ambient orders need only agree
    # locally on the intervals in question.
    left, right = runs(p), runs(q)
    blocks = {}
    for i, j in enumerate(p):
        blocks.setdefault((left[i], right[j]), []).append(i)
    assert len(blocks) <= (1 + max(left)) * (1 + max(right))
    for indices in blocks.values():
        assert all(b == a + 1 for a, b in pairwise(indices))
        target = [p[i] for i in indices]
        assert any(all(b == a + d for a, b in pairwise(target)) for d in (-1, 1))
    # Count missing unordered adjacent pairs for the two directions.
    for order in (p, q):
        assert sum(abs(a - b) != 1 for a, b in pairwise(order)) <= len(blocks) - 1
    return len(blocks)


def check():
    n = 8
    count = 0
    for p in permutations(range(n)):
        q = tuple(p.index(j) for j in range(n))
        assert refine(p, q) == refine(q, p)
        count += 1
    print(count, "permutations checked in both directions.")
    # One-direction monotonicity alone would miss every adjacency here.
    odds_last = (0, 2, 4, 6, 1, 3, 5, 7)
    assert max(runs(odds_last)) == 1
    assert refine(odds_last, tuple(odds_last.index(i) for i in range(n))) == n
    print("Two monotone pieces can still lose all seven adjacencies before refinement.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check()
