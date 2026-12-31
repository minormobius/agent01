"""A single joint placement with only three stars left at ring four."""

import json
from pathlib import Path
from itertools import combinations

from long_straight_frontier import mirror, rebuild, identify, ball, grow, separation, rat, Q, sub, norm2
from long_straight_diamond_bound import collision
from check import choose

LAST = {
    39: ([151,74,32,18,40,226], [(4,18,32), (18,39,40)]),
    53: ([170,54,48,49,61,174], [(5,6,24), (33,48,49)]),
    84: ([190,89,62,65,85,222], [(48,49,53), (62,84,89)]),
}


def joint():
    p, h, r = rebuild(rat(1, 10**6))
    p = mirror(p, h, r, 70)
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    assert len(data) == 49
    for t, row, guides, sign, cost in data:
        assert t not in h and all(i < len(p) for i in row)
        grow(p, h, t, row, guides, sign, 10**7)
        v = [sub(p[i], p[t]) for i in h[t]]
        d = [norm2(sub(v[i], v[j])) for i, j in combinations(range(7), 2)
             if j-i not in (1, 6)]
        assert sum(k.lo > Q for k in d) == cost and sum(k.hi < Q for k in d) == 14-cost
    return p, h, r


def verify():
    p, h, r = joint()
    g, ids = identify(h)
    assert set(ids) == set(range(len(p))) and len(set(ids.values())) == len(p) == 229
    assert len(h) == 82 and ball(h, 5, 3) - set(h) == set(LAST)
    counts = separation(p, h, r)
    print("faces, pairs, partitions, rescaled", *counts)
    assert counts == (309, 47586, 49972, 58)
    faces = {frozenset((t,j,row[i-1])) for t,row in h.items() for i,j in enumerate(row)}
    for t, (row, hits) in LAST.items():
        rim = g[ids[t]]
        assert len(set(rim)-set(ids.values())) == 1
        assert any(all(rim[(i+d*j)%7] == ids[v] for j,v in enumerate(row))
                   for i in range(7) for d in (-1, 1))
        for s, face in zip((-1, 1), hits):
            x = p + [choose([p[t], p[row[-1]], p[row[0]]], s, 1)]
            assert frozenset(face) in faces and row[0] not in face
            assert collision(x, row[0], 229, *face)
        print(t, "both tips blocked")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
