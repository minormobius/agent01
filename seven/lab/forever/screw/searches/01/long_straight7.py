"""An arbitrary sequence of four or five full stars on one seventh-band segment."""

from collections import Counter
from long_straight import tower, here, move, choose, close, sub, norm2, rat, canonical
from long_straight_switch import before, data, fit, json
from long_straight6 import fans, apices, Q
from long_straight_sites import collision
from long_edge import locate
from long_28 import edge_arcs

row, faces, level, boundary = tower(7)
record = json.loads((here / "long_straight7.json").read_text())


def make(d):
    q = before[:52] + data["dense"]
    _, _, old = fit(q)
    for v in set(fans) - old:
        for t in fans[v][2:]:
            q[t - 3] = None
    choices = json.loads((here / "long_straight_sites.json").read_text())
    for label, changes in choices.items():
        for t, x in changes[d if label == "124" else 0].items():
            q[int(t) - 3] = x
    p, block, stars = fit(q)
    assert stars == old | {85, 91, 104, 113, 124} and len(stars) == 43
    assert all(p[t] for t in apices)
    extra = record[["blocked", "open"][d]]
    for i in range(377, len(row)):
        if str(i) not in extra:
            p.append(None)
            continue
        parents = [move(p[t], m) for t, m in row[i]]
        x = choose(parents, extra[str(i)], 10**9)
        assert x[1].lo > 0
        for a in parents:
            close(norm2(sub(x, a)) - rat(1))
        p.append(x)
    full = {g for g in faces if all(p[t] for t, m in g)}
    assert set(block) <= full
    count = Counter(t for g in full for t, m in g)
    assert {t for t in range(144, 377) if count[t] == 7} == {322, 323, 199, 324} | (
        {325} if d else set()
    )
    assert set(count) == {i for i, x in enumerate(p) if x}
    assert bool(p[525]) == bool(d)
    print("state", d + 1, "faces", len(full), "full sixth-level centers", 4 + d)
    return p, full, q


def run():
    # Prove every mixture directly, including pairs between the two levels.
    a, A, q = make(0)
    b, B, r = make(1)
    changes = {t for t in range(3, 377) if q[t - 3] != r[t - 3]}
    changes.update(t for t in range(377, len(row)) if a[t] or b[t])
    for t in range(55, len(row)):
        if not (a[t] or b[t]):
            continue
        for i, k in row[t]:
            if i in changes:
                assert k == 0
                changes.add(t)
    entries = []
    for g in sorted(A | B):
        changed = [k for i, k in g if i in changes]
        if not changed:
            assert g in A and g in B
            entries.append((g, None, 0, a))
            continue
        assert set(changed) == {0}
        if g in A:
            entries.append((g, 124, 1, a))
        if g in B:
            entries.append((g, 124, 2, b))
    collision(entries, set())
    assert norm2(sub(a[325], b[325])).lo * 10000 > 168**2 * Q

    # In state 1 even the required edge triangle by itself is impossible.
    valid = {canonical(g) for g in A}

    def old(f):
        g = tuple(map(tuple, f))
        assert canonical(g) in valid
        assert all(t not in changes or k == 0 for t, k in g)
        assert all(t < 377 for t, k in g)
        return g

    assert row[525] == [(325, 0), (200, 0)]
    x, y = row[525]
    rec = record["cut"]
    assert rec[0] == [124, 0]
    old((x, y, tuple(rec[0])))
    counts = Counter()
    pt = locate(a, move, Q // 1000)
    arcs = edge_arcs(
        pt,
        525,
        rec,
        pt(x),
        counts,
        rows=row,
        faces=[(x, (525, 0), y)],
        base_faces=A,
        old=old,
    )
    assert not arcs
    print("edge 525 blocked at radius 0.001", counts)


if __name__ == "__main__":
    run()
