"""The 89 exposed children of a complete 34-sector. Exact tests only."""

from collections import Counter
from long_straight9 import (
    here,
    json,
    tower,
    original,
    old,
    Q,
    choose,
    norm2,
    sub,
    rat,
    close,
    move,
    canonical,
    check_fan,
    lifted,
    box,
    compare,
    check_spacing,
    segment,
    target,
)

data = json.loads((here / "long_straight10.json").read_text())
rows, faces, levels, _ = tower(10)
order = tower(9)[3]
start = levels.index(10)
end = start + len(order)
children = order[order.index(5778) : order.index(5833) + 1]
assert len(children) == 89
fans = {v: [start + j - 1, start + j] for j, v in enumerate(order) if v in children}
for t in range(end, len(rows)):
    v, k = rows[t][0]
    if v in fans:
        assert not k
        fans[v].append(t)
edges = {t for fan in fans.values() for t in fan[:2]}
assert edges == set(range(9348, 9438))
cuts = {3582, 3586, 3589, 3601, 5798, 5809}
solo = {5799}
assert set(map(int, data["cuts"])) == cuts and set(map(int, data["single"])) == solo


def place(p, choices):
    p = p[:]
    for t in sorted(map(int, choices)):
        assert 377 <= t < len(p) and p[t] is None
        assert all(k == 0 for i, k in rows[t])
        parents = [p[i] for i, k in rows[t]]
        a = choose(parents, choices[str(t)], 10**9)
        assert a[1].lo > 0
        for b in parents:
            close(norm2(sub(a, b)) - rat(1))
        p[t] = a
    return p


def build():
    p = place(original[:377] + [None] * (len(rows) - 377), data["guides"])
    groups = [[] for _ in range(11)]
    for g in faces:
        if all(p[t] for t, k in g):
            h = max(levels[t] for t, k in g)
            if h >= 7:
                assert all(m == 0 for t, m in g)
            groups[max(h, 6)].append(g)
    assert set(groups[6]) == {g for g in old if all(t < 377 for t, m in g)}
    expected = [
        None,
        {322, 323, 199, 324, 325},
        set(target),
        set(segment),
        set(children) - cuts - solo,
    ]
    block = []
    for h, full in enumerate(expected, 6):
        block.extend(groups[h])
        count = Counter(t for g in block for t, m in g)
        assert set(count) == {t for t, a in enumerate(p) if a and levels[t] <= h}
        assert sum(count[t] == 7 for t in range(55, 144)) == 43
        if full is not None:
            assert full == {t for t in count if levels[t] == h - 1 and count[t] == 7}
    assert len(block) == 906 and len(count) == 675
    assert {t for t in range(start, end) if p[t]} == edges
    assert {t for fan in fans.values() for t in fan if not p[t]} == {
        fans[v][-1] for v in cuts | solo
    }
    print(
        "simultaneous",
        len(expected[-1]),
        "of",
        len(children),
        "all",
        len(edges),
        "edge tips",
    )
    return p, groups


def test_fixed(p, groups, e):
    # Keep all six-band translates and a single sector through depth nine.
    core = sum(groups[6:10], [])
    base = p[:start] + [None] * (len(p) - start)
    names = {canonical(g) for g in core}

    def known(f):
        g = tuple(map(tuple, f))
        assert canonical(g) in names
        assert all(t < 377 or m == 0 for t, m in g)
        return g

    total = 0
    powers = {3582: 6, 3586: 8, 3589: 5, 3601: 6, 5798: 12, 5809: 6}
    disjoint = set()
    for v in sorted(cuts):
        reads = set()
        l, r, c = check_fan(
            v,
            data["cuts"][str(v)],
            Q // 10 ** powers[v],
            base,
            core,
            rows,
            faces,
            fans,
            order,
            known,
            reverse=(v == 5798),
            reads=reads,
        )
        total += l * r + c["split"]
        print("excluded", v, l, r, c["split"])
        if v in {3582, 3586, 3589, 3601}:
            assert all(k == 0 for i, k in reads if levels[i] == 9)
            used = {i for i, k in reads if levels[i] == 9}
            assert v in used
            # With band eight frozen, record all ninth-band guides needed
            # to generate these positions, including indirect dependencies.
            parents = set(used)
            for t in range(start - 1, levels.index(9) - 1, -1):
                if t in parents:
                    parents.update(i for i, k in rows[t] if levels[i] == 9)
            assert not disjoint.intersection(parents)
            disjoint.update(parents)
            print("band nine", v, sorted(used), "extra parents", sorted(parents - used))
    print("terminal tests", total)
    assert total == 1621
    pair(data["pair"], base, core, known, e)
    # Earlier faces have already passed the simultaneous proof.
    zs = [move(base[t], m)[2] for g in core for t, m in g]
    low = min(z.lo for z in zs)
    high = max(z.hi for z in zs)
    boxes = [
        box(lifted(base, g, m))
        for g in core
        for m in ([0] if any(t >= 377 for t, k in g) else range(-7, 8))
    ]
    for v in sorted(solo):
        choices = data["single"][str(v)]
        assert set(map(int, choices)) == set(fans[v])
        a = place(base, choices)
        extra = []
        for f in faces:
            if not any(t >= start for t, m in f) or not all(a[t] for t, m in f):
                continue
            assert all(m == 0 for t, m in f)
            assert all(
                low + 8 * Q > a[t][2].hi and high - 8 * Q < a[t][2].lo for t, m in f
            )
            tri = box(lifted(a, f, 0))
            l, r, b, u, t, w, y = tri
            for L, R, B, U, T, W, x in boxes + extra:
                if l > R or L > r or b > U or B > u or t > W or T > w:
                    continue
                compare(x, y, 0)
            extra.append(tri)
        assert len(extra) == 1 + len(fans[v])
        assert len(extra) + sum(t == v for f in core for t, k in f) == 7
        print("additional individual fit", v)


def pair(sources, base, core, known, e):
    assert {5799, 3583} <= set(children) - cuts
    # A single actual angle on the edge 5799--3583 must serve both fans.
    tip = 9382
    assert rows[tip] == [(5799, 0), (3583, 0)]
    for v, side, omit in [(5799, 1, [[1, 0, 17]]), (3583, 0, [[1, 148, 174]])]:
        cert = sources[str(v)]
        assert fans[v][side] == tip and cert[0][side][0][0] == [2215, 0]
        l, r, c = check_fan(
            v, cert, e, base, core, rows, faces, fans, order, known, exempt={tip: omit}
        )
        assert l * r + c["split"] == (181 if v == 5799 else 21)
        print("forced interval", v, tip, omit, l * r + c["split"])


def spacing(p, groups):
    bad = {
        1: [(7, 7, (322, 323, 521), (325, 524, 850), 0)],
        2: [(7, 8, (322, 843, 844), (847, 2218, 1370), 2)],
        3: [
            (7, 10, (322, 323, 521), (3599, 15249, 9424), 2),
            (8, 9, (521, 1365, 2211), (2224, 5823, 3598), 3),
            (10, 8, (5788, 5789, 9365), (845, 1366, 2212), 0),
        ],
        4: [
            (9, 10, (1365, 2211, 3576), (5823, 9420, 15244), 0),
            (10, 9, (5788, 5789, 9365), (1374, 3598, 5824), 2),
        ],
        5: [(10, 10, (5789, 9365, 15155), (5823, 9420, 15244), 2)],
    }
    assert check_spacing(p, groups, bad, 6) == (4335399, 14427)
    # Maximum mean number of additional complete stars over the common base.
    weight = {6: 0, 7: 5, 8: 18, 9: 52, 10: 134}
    potential = {6: 0, 7: 0, 8: 0, 9: 0, 10: 248}
    for h in weight:
        count = Counter(t for g in sum(groups[6 : h + 1], []) for t, k in g)
        assert sum(count[t] == 7 for t in count if levels[t] >= 6) == weight[h]

    def fits(d, h, m):
        return not any(d >= a and h >= b for a, b, *_ in bad.get(m, ()))

    for d in range(7, 11):
        for h in range(7, 11):
            gap = next(m for m in range(1, 7) if fits(d, h, m))
            assert 6 * weight[h] <= 139 * gap + potential[h] - potential[d]
    cycle = [10, 6, 7, 6, 6, 6]
    for i, d in enumerate(cycle):
        for m in range(1, 7):
            assert fits(d, cycle[(i + m) % 6], m)
    assert sum(weight[d] for d in cycle) == 139
    print("maximum additional full stars per height 139/6", cycle)


if __name__ == "__main__":
    p, groups = build()
    spacing(p, groups)
    test_fixed(p, groups, Q // 10**12)
