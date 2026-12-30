"""Sharp tenth-band counts with three and then two holes. Exact replay."""

from long_straight84 import recipe, verify
from long_straight10 import (
    Counter,
    here,
    json,
    Q,
    build,
    start,
    rows,
    levels,
    faces,
    canonical,
    order,
    fans,
    children,
    check_fan,
    check_spacing,
)

record = json.loads((here / "long_straight86.json").read_text())
holes = {5798, 3589, 5809}


def new_state(further=False):
    p, groups = build()
    guides, missing = recipe("open")
    assert missing == holes | {5799}
    changes = {int(t): x for t, x in record["changes"].items()}
    assert {t for t in changes if t < start} == {
        1368,
        2214,
        3581,
        3582,
        3583,
        3584,
        3585,
        5796,
        5798,
        5801,
    }
    assert all(x != guides.get(t) for t, x in changes.items())
    guides.update(changes)
    missing = holes
    if further:
        last = {int(t): x for t, x in record["next"].items()}
        assert all(x != guides.get(t) for t, x in last.items())
        assert {t for t in last if t < 2584} == {845, 1366, 1367, 1368, 2212, 2214}
        assert sum(t < start for t in last) == 24
        guides.update(last)
        missing = holes - {5798}
    p, fs = verify(guides, missing, "further" if further else "joint", groups[6])
    groups = groups[:7] + [[] for i in range(4)]
    for f in fs:
        groups[max(levels[t] for t, m in f)].append(f)
    assert list(map(len, groups[6:])) == [402, 20, 49, 125, 318 + 2 * int(further)]
    return p, groups


def bound(p, groups, further=False):
    base = p[:start] + [None] * (len(p) - start)
    cuts = record["last" if further else "cuts"]
    assert set(map(int, cuts)) == (holes - {5798} if further else holes)
    for v, radius, power, cells, support in [
        (5798, None, 5, 190, None),
        (3589, 4, 7, 103, {3588, 3589, 3590, 5808, 5809, 5810, 5811}),
        (5809, 1, 6, 72, {3589, 5809, 5810}),
    ]:
        if str(v) not in cuts:
            continue
        j = children.index(v)
        keep = children if radius is None else children[j - radius : j + radius + 1]
        core = sum(groups[6:9], []) + [
            f for f in groups[9] if all(levels[t] < 9 or t in keep for t, m in f)
        ]
        names = {canonical(f) for f in core}

        def known(f):
            g = tuple(map(tuple, f))
            assert canonical(g) in names and all(t < 377 or k == 0 for t, k in g)
            return g

        reads = set()
        a, b, c = check_fan(
            v,
            cuts[str(v)],
            Q // 10**power,
            base,
            core,
            rows,
            faces,
            fans,
            order,
            known,
            reads=reads,
        )
        assert a * b + c["split"] == cells
        if support is not None:
            assert {i for i, m in reads if levels[i] == 9} == support
        print(
            "excluded",
            v,
            "cells",
            cells,
            "ninth-band faces retained",
            len(core) - sum(map(len, groups[6:9])),
        )
    assert len(children) - len(cuts) == 86 + int(further)


def separation(p, groups, further=False):
    # Minimal forbidden ordered pairs, with strict piercings.
    bad = {
        1: [(7, 7, (324, 523, 848), (325, 200, 525), 0)],
        2: [(7, 8, (322, 843, 844), (847, 2218, 1370), 2)],
        3: [
            (7, 10, (322, 843, 844), (3600, 5827, 9427), 0),
            (8, 9, (521, 1365, 2211), (2224, 5823, 3598), 3),
            (10, 8, (5788, 5789, 9365), (845, 1366, 2212), 0),
        ],
        4: [
            (9, 10, (2211, 5788, 5789), (5822, 5823, 9420), 2),
            (10, 9, (5789, 15155, 15156), (2223, 3595, 5819), 0),
        ],
        5: [(10, 10, (5789, 9365, 15155), (5823, 9420, 15244), 2)],
    }
    if further:
        bad[2].append((10, 7, (5786, 15147, 15148), (322, 520, 843), 2))
        bad[4][1] = (*bad[4][1][:-1], 3)
        bad[5] = [(10, 10, (5789, 9365, 15155), (5823, 3598, 9421), 0)]
    check_spacing(p, groups, bad, 6)
    gain = 139 if further else 143
    weights = {6: 0, 7: 5, 8: 18, 9: 52, 10: 138 + int(further)}
    potential = {6: 0, 7: 0, 8: 0, 9: 0, 10: 278 if further else 256}

    def fits(d, h, m):
        return not any(d >= a and h >= b for a, b, *_ in bad.get(m, ()))

    for h, w in weights.items():
        count = Counter(t for g in sum(groups[6 : h + 1], []) for t, k in g)
        assert w == sum(count[t] == 7 for t in count if levels[t] >= 6)
        if h == 6:
            continue
        for d in range(7, 11):
            gap = next(m for m in range(1, 7) if fits(d, h, m))
            assert 6 * w <= gain * gap + potential[h] - potential[d]
    cycle = [10, 6, 6 if further else 7, 6, 6, 6]
    for i, d in enumerate(cycle):
        for m in range(1, 7):
            assert fits(d, cycle[(i + m) % 6], m)
    assert sum(weights[d] for d in cycle) == gain
    print("maximum additional stars per height", f"{gain}/6", cycle)


if __name__ == "__main__":
    for further in [False, True]:
        p, groups = new_state(further)
        bound(p, groups, further)
        separation(p, groups, further)
