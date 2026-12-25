"""Independent finite counts using only the abstract triangular disks and BFS."""

from math import isqrt
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "p3"))
from disk import disk


def floor_alpha(k):
    return (3 * k - isqrt(5 * k * k) - 1) // 2 if k > 0 else 0


def samples(N=10):
    n, t, r = disk(N)
    nb = [set() for _ in range(n)]
    for a, b, c in t:
        nb[a].update((b, c))
        nb[b].update((a, c))
        nb[c].update((a, b))
    # Orient each ring by its inside faces. A parent block starts after
    # the shared vertex between its predecessor and itself.
    nxt = {b: c for a, b, c in t if r[b] == r[c] == r[a] + 1}
    nxt.update({c: a for a, b, c in t if r[c] == r[a] == r[b] + 1})
    nxt.update({a: b for a, b, c in t if r[a] == r[b] == r[c] + 1})
    assert len(nxt) == n - 1
    order = list(range(1, 8))
    count = 1
    degree = 0
    for h in range(1, N + 1):
        if h > 1:
            (shared,) = (a for a in nb[order[0]] & nb[order[-1]] if r[a] == h)
            v = nxt[shared]
            order = [v]
            while order[-1] != shared:
                order.append(nxt[order[-1]])
        assert len(order) % 7 == 0 and len(set(order)) == len(order)
        period = len(order) // 7
        # k at phase in [1-delta,1) starts a group. Only keep complete groups.
        keep = set()
        for k in range(period - 20):
            if floor_alpha(k + 21) - floor_alpha(k) == 9:
                for j in (0, 1, 5, 6, 7, 13, 14, 15, 19, 20):
                    keep.update(order[k + j :: period])
        add = part = 0
        for i in order:
            seen = {i}
            front = seen
            for _ in range(4):
                front = set.union(*(nb[j] for j in front)) - seen
                seen = seen | front
            down = 2 * sum(r[j] < h for j in front)
            add += down + sum(r[j] == h for j in front)
            if i in keep:
                part += down + len(front & keep)
        yield h, count + len(order), degree + add, count + len(keep), degree + part
        count += len(order)
        degree += add
    assert count == n


if __name__ == "__main__":
    for h, n, a, m, b in samples():
        print(h, n, a, round(a / n, 7), m, b, round(b / m, 7), flush=True)
