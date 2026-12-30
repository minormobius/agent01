"""Simultaneous eighth-band placements on the translating ladder."""

from collections import Counter
from long_straight7 import (
    here,
    json,
    make,
    record,
    tower,
    move,
    close,
    choose,
    norm2,
    sub,
    rat,
)
from long_five import clearance

rows, faces, levels, rim = tower(8)
target = [843, 844, 521, 845, 846, 522, 847, 523, 848, 849, 524, 850, 851]
prev = tower(7)[3]
j = prev.index(843)
assert prev[j : j + 13] == target
original, old, base = make(1)
guides = [None] * 3 + base + [None] * (len(rows) - 377)
for t, x in record["open"].items():
    guides[int(t)] = x
data = json.loads((here / "long_straight8_joint.json").read_text())


def build(name):
    q = guides[:]
    changes = {int(t): x for t, x in data[name].items()}
    assert {t for t in changes if t < 377} == {"nine": set(), "eleven": {200, 322}}[
        name
    ]
    if name == "nine":
        assert min(changes) >= 987
    for t, x in changes.items():
        assert q[t] != x
        q[t] = x
    p = original[:3]
    for t, x in enumerate(q[3:], 3):
        if x is None:
            p.append(None)
            continue
        parents = [move(p[i], m) for i, m in rows[t]]
        a = choose(parents, x, 10**9)
        assert a[1].lo > 0
        for b in parents:
            close(norm2(sub(a, b)) - rat(1))
        p.append(a)
    block = [g for g in faces if all(p[t] for t, m in g)]
    assert {g for g in block if all(t < 987 for t, m in g)} == old
    moved = {
        t
        for t in range(3, 987)
        if p[t] and norm2(sub(p[t], original[t])).hi > rat(1, 10**30).hi
    }
    assert all(norm2(sub(p[t], original[t])).lo > rat(1, 10**12).hi for t in moved)
    assert {t for t in moved if t < 377} == {
        "nine": set(),
        "eleven": {200, 322, 323, 325},
    }[name]
    if name == "nine":
        assert not moved
    count = Counter(t for g in block for t, m in g)
    assert set(count) == {t for t, x in enumerate(p) if x}
    assert sum(count[t] == 7 for t in range(55, 144)) == 43
    assert {t for t in range(144, 377) if count[t] == 7} == {322, 323, 199, 324, 325}
    full = {t for t in prev if count[t] == 7}
    gaps = {"nine": {522, 523, 524, 850}, "eleven": {523, 851}}[name]
    assert full == set(target) - gaps
    assert all(p[987 + k] for k in range(j - 1, j + 13))
    print(name, len(block), "faces", len(full), "full. Missing", sorted(gaps))
    return p, block, q


def run():
    for name in ["nine", "eleven"]:
        p, block, q = build(name)
        clearance(p, block, move, rat(1), 10**11)


if __name__ == "__main__":
    run()
