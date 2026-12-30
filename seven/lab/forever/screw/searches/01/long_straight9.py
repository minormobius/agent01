"""Two sectors, their exact spacing laws and a sharp two-star obstruction."""

from collections import Counter
from long_straight8_cuts import check_fan
from long_straight8_joint import guides, original, target, old
from long_straight7 import (
    here,
    json,
    tower,
    move,
    Q,
    close,
    choose,
    norm2,
    sub,
    rat,
    canonical,
)
from long_straight6 import box, lifted, compare
from long_straight_sites import dets, strict

data = json.loads((here / "long_straight9.json").read_text())
rows, faces, levels, rim = tower(9)
order = tower(8)[3]
start = levels.index(9)
end = start + len(order)
segment = order[order.index(2207) : order.index(2228) + 1]
assert len(segment) == 34
fans = {
    v: [start + j - 1, start + j]
    + [t for t in rim if t >= end and rows[t][0] == (v, 0)]
    for j, v in enumerate(order)
    if v in segment
}
miss = {2215, 1368}
assert fans[2215] == [3582, 3583, 5798, 5799] and fans[1368] == [3583, 3584, 5800]


def build(complete):
    q = guides[:377] + [None] * (len(rows) - 377)
    for name, x in data["complete" if complete else "guides"].items():
        t = int(name)
        assert 377 <= t < len(q)
        q[t] = x
    p = original[:377]
    for t in range(377, len(q)):
        if q[t] is None:
            p.append(None)
            continue
        assert all(m == 0 for i, m in rows[t])
        parents = [p[i] for i, m in rows[t]]
        a = choose(parents, q[t], 10**9)
        assert a[1].lo > 0
        for b in parents:
            close(norm2(sub(a, b)) - rat(1))
        p.append(a)
    groups = [[] for _ in range(10)]
    for g in faces:
        if all(p[t] for t, m in g):
            h = max(levels[t] for t, m in g)
            if h >= 7:
                assert all(m == 0 for t, m in g)
            groups[max(6, h)].append(g)
    assert set(groups[6]) == {g for g in old if all(t < 377 for t, m in g)}
    block = []
    for d, expected in zip(
        range(6, 10),
        [
            None,
            {322, 323, 199, 324, 325},
            set(target),
            set(segment) if complete else set(segment) - miss,
        ],
    ):
        block.extend(groups[d])
        count = Counter(t for g in block for t, m in g)
        assert set(count) == {t for t, a in enumerate(p) if a and levels[t] <= d}
        assert sum(count[t] == 7 for t in range(55, 144)) == 43
        full = {t for t in count if levels[t] == d - 1 and count[t] == 7}
        if expected is not None:
            assert full == expected
        print("depth", d, "faces", len(block), "new full stars", len(full))
    assert {t for t in range(start, len(p)) if p[t]} == {
        t for v in segment for t in fans[v]
    } - (set() if complete else {3583, 5799, 5800})
    return p, groups


def spacing(p, groups, complete):
    # Minimal forbidden pairs of depths (lower, upper), with a strict crossing
    # of two indicated triangles. Every higher level contains the lower ones.
    bad = {
        1: (7, 7, (322, 323, 521), (325, 524, 850), 0),
        2: (7, 9, (322, 323, 521), (1374, 2225, 3599), 2),
    }
    if complete:
        bad[2] = (7, 8, (322, 843, 844), (847, 2218, 1370), 2)
        bad[3] = (8, 9, (521, 1365, 2211), (1374, 5824, 3599), 2)
    result = check_spacing(
        p, groups, {k: [v] for k, v in bad.items()}, 4 if complete else 3
    )
    assert result == ((1505032, 9746) if complete else (1163787, 9698))


def check_spacing(p, groups, bad, last):
    # At positive offsets omit just the products already ruled out by
    # the strict witnesses below. At offset zero test the maximal state.
    def entries(m):
        return [
            (h, g, box(lifted(p, g, m)))
            for h in range(6, len(groups))
            for g in groups[h]
        ]

    low = entries(0)
    heights = [move(p[t], m)[2] for h, g, b in low for t, m in g]
    span = (max(z.hi for z in heights) - min(z.lo for z in heights)) // Q
    assert span == last
    allowed = {
        (m, h, d)
        for m in range(span + 1)
        for h in range(6, len(groups))
        for d in range(6, len(groups))
        if not any(d >= a and h >= b for a, b, *_ in bad.get(m, ()))
    }
    tested = near = 0
    for m in range(span + 1):
        for i, (h, g, (l, r, b, u, t, w, y)) in enumerate(entries(m)):
            for d, f, (L, R, B, U, T, W, x) in (low if m else low[:i]):
                if (m, h, d) not in allowed:
                    continue
                tested += 1
                if l > R or L > r or b > U or B > u or t > W or T > w:
                    continue
                near += 1
                compare(x, y, 0)
    print("last offset", span, "compatible pairs", tested, "overlapping boxes", near)
    for m, entries_at_m in bad.items():
        assert 0 < m <= span
        for d, h, lower, upper, j in entries_at_m:
            f = tuple((t, 0) for t in lower)
            g = tuple((t, 0) for t in upper)
            assert f in groups[d] and g in groups[h]
            assert strict(dets([move(p[i], m) for i, k in g], [p[i] for i, k in f], j))
            print("strict crossing", m, f, g, j)
    return tested, near


def exclude(p, groups, e):
    core = groups[6] + groups[7] + groups[8]
    names = {canonical(g) for g in core}

    def known(f):
        g = tuple(map(tuple, f))
        assert canonical(g) in names
        if any(i >= 377 for i, m in g):
            assert all(m == 0 for i, m in g)
        return g

    assert set(map(int, data["cuts"])) == miss
    for v in sorted(miss):
        l, r, counts = check_fan(
            v, data["cuts"][str(v)], e, p, core, rows, faces, fans, order, known
        )
        print("excluded", v, l, r, counts)


if __name__ == "__main__":
    for complete in [False, True]:
        p, g = build(complete)
        spacing(p, g, complete)
        if not complete:
            exclude(p, g, Q // 10**10)
