"""Sharpness of the three-change bound for the partial fifth ring."""
import json
from pathlib import Path

from long_straight_surplus import (
    read, examples, certificates, expand, more, prepare, disk,
)


def verify():
    hits = set.union(*examples(read()))
    C = certificates(hits)
    states = sorted(set(expand(C)) | more(C, hits))
    assert len(states) == 35602
    U, Q = prepare(states, allow_bb=True)
    t = disk(5)
    root = Path(__file__)
    old = json.loads(root.with_name("long_straight_four_control.json").read_text())
    ids = json.loads(root.with_suffix(".json").read_text())
    assert all(type(i) is int and 0 <= i < len(states) for i in ids)
    assert [i for i in range(85) if old[i] != ids[i]] == [44, 70, 78]
    tips = [v for v in range(232, len(t)) if sum(u < 232 for u in t[v]) == 2]
    assert len(tips) == 147 and len(ids) == 379
    y = dict(zip([*range(232), *tips], ids))
    edges = 0
    for i in y:
        for j, v in enumerate(t[i]):
            if v not in y or v >= i:
                continue
            assert Q[U[y[i]][j]] >> U[y[v]][t[v].index(i)] & 1
            edges += 1
    print("centers, edges, changed ring-four states", len(y), edges,
          sum(ids[i] != old[i] for i in range(85, 232)))
    assert edges == 840


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
