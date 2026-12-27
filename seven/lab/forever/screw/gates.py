"""Verify 16 two-triangle gaps, their two roots each and the required refits."""

import json

from check import Q, all_pairs, choose, here, reconstruct
from locks import pad, pierces, signs
from strip import build, rim, shifted, topology


def template(data):
    """Induce a subcomplex by removing one final private vertex per gap."""
    full, rows = build(5)
    topology(5, full, rows)
    old, base = build(4)
    outer = set(rim(old))
    done, left, right = (set(data[name]) for name in ("extra", "left", "right"))
    assert data["rings"] == 4 and len(done) == 18
    assert len(done | left | right) == len(done) + len(left) + len(right)
    assert done | left | right <= outer
    n = len(base) + len(outer)
    missing = set()
    for v in outer - done:
        chain = [u for u in range(n, len(rows)) if rows[u][0][0] == v]
        if v in left or v in right:
            assert len(chain) == 2
            a, b = chain
            if v in right:
                missing.add(a)
                # Make b depend only on its center and the right apex.
                rows[b] = [rows[b][0], rows[b][2]]
            else:
                missing.add(b)
        else:
            assert len(chain) == 1
            missing.add(chain[0])
    ids = {u: i for i, u in enumerate(u for u in range(len(rows)) if u not in missing)}

    def label(face):
        return [(ids[t], j) for t, j in face]

    block = [tuple(label(f)) for f in full if all(u in ids for u, j in f)]
    assert len(ids) == 128 and len(block) == 167 and len(full) == 199
    for v in outer - done:
        assert sum(t == v for f in block for t, j in f) == 5
    return block, [label(rows[u]) for u in ids]


def gap(R, t):
    left = next((v, -j) for v, (u, j) in R.items() if u == t)
    return [(t, 0), left, R[t]]


def test(t, anchors, records, radius, X, block, move):
    def box(key):
        v, j = key
        return pad(move(X[v], j), radius)

    support = set(anchors)
    triple = list(map(box, anchors))
    assert len(records) == 2
    for s, (side, u, j, i) in zip((1, -1), records):
        assert side in (0, 1) and 0 <= u < 5 and 0 <= i < len(block)
        w = choose(triple, s, 1)
        new = [triple[0], triple[side + 1], w]
        old = shifted(block[i], j)
        if u < 3:
            edge = [old[u], old[(u + 1) % 3]]
            support.update(edge)
            volumes = signs(new, list(map(box, edge)))
        else:
            support.update(old)
            volumes = signs(list(map(box, old)), [new[u - 3], w])
        assert pierces(volumes), (t, s)
    return support


def verify():
    data = json.loads((here / "gates.json").read_text())
    X, D, B, move, h = reconstruct(data, *template(data))
    R = rim(B)
    print(
        "Vertices by layer", [D.count(i) for i in range(6)], "faces", len(B), flush=True
    )
    unfinished = set(range(21, 55)) - set(data["extra"])
    assert set(map(int, data["cuts"]["500"])) == unfinished
    for level, count in [(500, 10), (2000, 9), (5000, 6)]:
        cuts = data["cuts"][str(level)]
        independent = set(data["independent"]) if level == 500 else set(map(int, cuts))
        assert len(independent) == count and independent <= set(map(int, cuts))
        occupied = set()
        reach = 0
        for key, records in cuts.items():
            t = int(key)
            assert t in unfinished
            support = test(t, gap(R, t), records, level * Q // 10**6, X, B, move)
            reach = max(reach, max(abs(i) for v, i in support))
            if t in independent:
                types = {u for u, j in support}
                assert len(types) == len(support) and not types & occupied
                occupied.update(types)
        print(
            "Radius",
            level / 10**6,
            "blocked",
            len(cuts),
            "independent",
            sorted(independent),
            "reach",
            reach,
            flush=True,
        )
    all_pairs(X, B, move, h)
    print("PASS gates.json")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
