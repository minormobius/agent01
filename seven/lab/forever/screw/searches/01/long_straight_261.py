"""Extend the twelve repaired stars to 261, keeping all 385 bridges."""

from collections import Counter
import json
from pathlib import Path

from long_straight_unlock6 import complete, repair, start, unlock, identify6, check_pairs
from long_straight_193 import place, choose


def grow(p, f):
    assert (len(p), len(f)) == (1014, 1256)
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    turns = dict(data["turns"])
    rows = data["fans"]
    assert len(turns) == len(data["turns"]) == 76
    assert set(turns) <= set(range(617, 1002))
    assert len(rows) == 249 and sum(not r for t, s, r in rows) == 87
    assert all(len(r) == 3 and all(isinstance(x, int) for x in r)
               for r in list(turns.values()) + [r for t, s, r in rows if r])
    used = Counter(i for t in f for i in t)
    assert all(used[i] == 1 for i in turns)
    assert all(used[t] < 7 for t, s, r in rows)
    q = p.copy()
    for a, b, i in f[847:1232]:
        if i in turns:
            q[i] = choose([q[a], q[b]], turns[i], 10**9)
    q, g = place(q, f, rows)
    assert (len(q), len(g)) == (1425, 1916)
    counts = identify6(q, g)
    done = {i for i, n in counts.items() if n == 7}
    assert done == {i for i, n in used.items() if n == 7} | {t for t, s, r in rows}
    assert len(done) == 493
    check_pairs(q, g, set(turns) | set(range(len(p), len(q))))
    return q, g


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    grow(*unlock(*complete(*repair(*start()))))
