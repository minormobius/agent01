"""Two separated repairs and the loss of a complete fan when they are combined."""

from collections import Counter
from long_straight10 import (
    Q,
    here,
    json,
    rows,
    faces,
    levels,
    order,
    children,
    fans,
    data,
    edges,
    start,
    build,
    place,
    segment,
    target,
    canonical,
    box,
    lifted,
    compare,
    check_fan,
    move,
)
from long_relay_pair import dets, strict
from long_edge import locate

patch = json.loads((here / "long_straight_repair.json").read_text())
a, b = ({int(t): x for t, x in patch[label].items()} for label in ["left", "right"])
assert not a.keys() & b.keys()
assert {t for t in a if t < start} == {3586, 5804}
assert {t for t in b if t < start} == {
    1375,
    2225,
    2227,
    3598,
    3599,
    3600,
    3601,
    3602,
    3603,
    3604,
    5825,
    5827,
    5830,
    5832,
}
assert all(t >= 987 and data["guides"].get(str(t)) != x for t, x in (a | b).items())
missing = {3582, 5798, 5799, 3589, 5809}


def dependent(changes):
    changed = set(changes)
    for t in range(377, len(rows)):
        if any(i in changed for i, m in rows[t]):
            changed.add(t)
    return changed


def checks(state, base, common):
    guides = {int(t): x for t, x in data["guides"].items()}
    if "A" in state:
        guides.update(a)
    if "B" in state:
        guides.update(b)
    if state == "AB":
        # Keep all through nine. Also keep just the 3601 fan as a control.
        guides = {t: x for t, x in guides.items() if t < start or t in fans[3601]}
    p = place(base, {str(t): x for t, x in guides.items() if x is not None})
    fs = [g for g in faces if any(t >= 377 for t, m in g) and all(p[t] for t, m in g)]
    assert all(m == 0 for g in fs for t, m in g)
    count = Counter(t for g in common + fs for t, m in g)
    assert set(count) == {i for i, x in enumerate(p) if x}
    expected = {
        "A": set(children) - missing - {5803, 5804, 3601},
        "B": set(children) - missing - {3586, 5826},
        "AB": {3601},
    }
    for h, want in enumerate(
        [{322, 323, 199, 324, 325}, set(target), set(segment), expected[state]], 6
    ):
        assert {t for t in count if levels[t] == h and count[t] == 7} == want
    if state != "AB":
        assert all(p[t] for t in edges)
    print(state, len(fs), "added faces", len(expected[state]), "full children")
    return p, fs


def pairs(first, second):
    for l, r, u, v, b, t, x in first:
        for L, R, U, V, B, T, y in second:
            if l > R or L > r or u > V or U > v or b > T or B > t:
                continue
            compare(x, y, 0)


def spacing(base, common, variants):
    allz = [move(base[t], k)[2] for f in common for t, k in f] + [
        p[t][2] for p, fs in variants for f in fs for t, k in f
    ]
    assert max(z.hi for z in allz) - min(z.lo for z in allz) < 7 * Q

    def boxes(p, fs, k):
        return [box(lifted(p, f, k)) for f in fs]

    lower = boxes(base, common, 0)
    for i, g in enumerate(lower):
        pairs([g], lower[:i])
    for m in range(1, 7):
        pairs(lower, boxes(base, common, m))
    old = [g for m in range(-6, 7) for g in boxes(base, common, m)]
    for p, fs in variants:
        block = boxes(p, fs, 0)
        for i, g in enumerate(block):
            pairs([g], block[:i])
        pairs(block, old)
        for q, gs in variants:
            pairs(block, boxes(q, gs, 6))
    print("any mixture at gaps of at least six")


def lost(states, common):
    left, lf = states["A"]
    p, fs = states["AB"]
    core = common + [f for f in fs if all(t < start for t, m in f)]
    right = dependent(b)
    two = {(850, 2225, 2226), (2225, 5825, 5826)}
    core = [
        f
        for f in core
        if all(i not in right for i, k in f) or tuple(i for i, k in f) in two
    ]
    names = {canonical(g) for g in core}
    assert not right & dependent(a) & {t for t in range(start) if p[t]}
    remote = set()

    def known(f):
        f = tuple(map(tuple, f))
        assert canonical(f) in names
        assert all(t < 377 or k == 0 for t, k in f)
        if any(t in right for t, k in f):
            remote.add(tuple(t for t, k in f))
        return f

    # Check the two smaller inputs with one remote triangle apiece.
    # All retained old pairs have already been certified by the AB state.
    assert set(patch["one"]) == {"0", "1"}
    for j, kept in enumerate(sorted(two)):
        control = patch["one"][str(j)]
        assert set(map(int, control)) == set(fans[3586])
        z = place(p[:start] + [None] * (len(p) - start), control)
        small = [
            g
            for g in core
            if not any(i in right for i, k in g) or tuple(i for i, k in g) == kept
        ]
        old = [
            box(lifted(z, g, m))
            for g in small
            for m in (range(-7, 8) if all(i < 377 for i, k in g) else [0])
        ]
        heights = [move(z[i], k)[2] for g in common for i, k in g]
        low = min(t.lo for t in heights)
        high = max(t.hi for t in heights)
        n = 0
        for g in faces:
            if not any(i >= start for i, k in g) or not all(z[i] for i, k in g):
                continue
            assert (3586, 0) in g
            assert all(
                k == 0 and high - 8 * Q < z[i][2].lo and z[i][2].hi < low + 8 * Q
                for i, k in g
            )
            tri = box(lifted(z, g, 0))
            pairs([tri], old)
            old.append(tri)
            n += 1
        assert n == 4 and n + sum((3586, 0) in g for g in small) == 7
        print("3586 possible with only", kept)
    reads = set()
    l, r, c = check_fan(
        3586,
        patch["cut"],
        Q // 10**5,
        p,
        core,
        rows,
        faces,
        fans,
        order,
        known,
        reads=reads,
    )
    assert l * r + c["split"] == 67
    assert remote == two
    assert {i for i, k in reads if i in right} == {2225, 2226, 5825, 5826}
    print("mixed exclusion at 3586", l, r, dict(c), sorted(remote))
    # The unmodified choice in A gives a concrete strict crossing in the union.
    new = (3586, 9389, 15194)
    assert tuple((t, 0) for t in new) in lf
    for t in new:
        assert t not in right
    lo = locate(left, move, Q // 10**4)
    hi = locate(p, move, Q // 10**4)
    assert strict(
        dets([lo((t, 0)) for t in new], [hi((t, 0)) for t in (2225, 5825, 5826)], 5)
    )
    print("strict crossing retained at coordinate radius 0.0001")


if __name__ == "__main__":
    p, groups = build()
    common = groups[6]
    base = p[:377] + [None] * (len(rows) - 377)
    states = {key: checks(key, base, common) for key in ["A", "B", "AB"]}
    spacing(p, common, [(p, sum(groups[7:], [])), *states.values()])
    lost(states, common)
