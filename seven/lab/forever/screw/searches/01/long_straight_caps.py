"""Find the unsigned, six-comparison obstruction to the radius-three control."""

from collections import Counter

from pathlib import Path
import json

from long_straight_control import disk, edge
from long_straight_catalogue import realized, orbit


def arm(L, i, d):
    # 0 = no two-step path, 1 = path, 2 = path with terminal near the other rim.
    a, b, c = (i + 2 * d) % 7, (i + 3 * d) % 7, (i - d) % 7
    if edge(c, (i + d) % 7) in L or edge(i, a) in L or edge(i, b) in L:
        return 0
    return 1 + int(edge(c, b) not in L)


def blocked(L, i, M, j):
    return any(arm(L, i, d) + arm(M, j, d) >= 3 for d in (-1, 1))


def conflicts(t, lists):
    for v, row in enumerate(t):
        for i, u in enumerate(row):
            if u >= v:
                continue
            j = t[u].index(v)
            if blocked(lists[v], i, lists[u], j):
                yield v, i, u, j


def verify():
    t = disk()
    lists = [
        tuple(map(tuple, L))
        for L, h, x in json.loads(
            Path(__file__).with_name("long_straight_control.json").read_text()
        )
    ]
    hits = list(conflicts(t, lists))
    print("conflicts (center, slot, other center, slot)", hits)
    assert hits == [(43, 1, 13, 4)]
    for v, i in [(43, 1), (13, 4)]:
        print(
            v,
            "path",
            *[t[v][(i - j) % 7] for j in (1, 2, 3)],
            "other rim",
            t[v][(i + 1) % 7],
            "class",
            arm(lists[v], i, -1)
        )
    Ls = {l for z in realized() for l in orbit(z) if (1, 6) not in l}
    for n in [8, 14]:
        counts = Counter((arm(l, 0, 1), arm(l, 0, -1)) for l in Ls if len(l) <= n)
        bad = sum(
            x * y
            for (a, b), x in counts.items()
            for (c, d), y in counts.items()
            if a + c >= 3 or b + d >= 3
        )
        print(n, sum(counts.values()), bad, sum(counts.values()) ** 2)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
