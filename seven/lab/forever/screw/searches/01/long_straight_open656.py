"""Attain 28 simultaneous stars through the restricted bridge window at 656."""

import json
from pathlib import Path

import long_straight_refit314 as dense
from long_straight_pair523 import five
from long_straight_paths import pierces
from long_straight_band331 import local, ROWS, crossing, hinges, tri

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
TARGET = set(range(330, 343)) | {314, 408, 409, 429, 464, 465, 470, 471,
                               508, 509, 522, 523, 534, 535, 536}


BRIDGES = [
    [
        [313, 415, 206, 696, 1, -4050347],
        [309, 573, 202, 798, -1, -32241513],
        [308, 572, 202, 799, 1, 837004],
        [310, 426, 203, 801, 1, 2758751],
        [351, 606, 230, 873, 1, -72101241],
        [350, 605, 230, 913, -1, 36022276],
        [520, 521, 185, 945, -1, -97230055],
        [350, 406, 174, 947, -1, -15585791]
    ],
    [
        [313, 415, 206, 696, 1, -4050347],
        [308, 572, 202, 799, 1, -59931060],
        [310, 426, 203, 801, 1, 6192089],
        [351, 606, 230, 873, 1, 12954654],
        [350, 605, 230, 913, -1, 25785310],
        [316, 416, 209, 919, 1, -25833472],
        [316, 526, 210, 920, -1, -4282255],
        [350, 406, 174, 947, -1, -82950853]
    ]
]
REFIT = [
    [(406, 947, 350, 962, -1, 60361517, 1),
     (414, 951, 308, 981, -1, 5821950, -1),
     (521, 865, 336, 945, -1, 44452743, -1),
     (573, 798, 309, 800, 1, -1901728, -1),
     (605, 892, 606, 913, -1, 19909445, 1)],
    [(406, 947, 350, 962, -1, -86876743, -1),
     (416, 669, 315, 919, -1, 3344234, -1),
     (521, 865, 336, 945, -1, 11523825, -1),
     (605, 892, 606, 913, -1, 75805912, -1)]
]
# Removed before adding the new fans with all bridge tips fixed.
OMIT = [
    {308, 309, 310, 311, 313, 329, 343, 346, 350, 351, 406, 414, 426, 520, 521, 537, 572, 573, 605},
    {308, 310, 311, 313, 316, 329, 343, 346, 350, 351, 406, 416, 426, 520, 521, 526, 572, 573, 605},
]


def build(base, original, sides):
    p, g = local.placement(base, original, sides, -1670, -1670)
    # Place all sixth-ring rows together so that 333 and 523 share tip 724.
    y, f = p[:617], g[:847]
    local.control.local(y, f, local.ROWS+ROWS[:3]+DATA, set(base[1][847:1232]))
    for i in sides:
        local.control.extra(y, f, i)
    return y, f


def direct_fit(base, original, index):
    p, h = dense.grow(index, dense.relay.grow(index, base))
    y, g = build((p, h), original, ())
    assert {k for k in range(617) if p[k] is not y[k]} == local.MOVED
    assert (len(y), len(tri.edges(g)), len(g)) == (697, 1651, 955)
    assert {t for t, n in tri.identify6(y, g).items() if n == 7} == set(range(232)) | TARGET
    assert TARGET - {t for t, _, _ in h[1232:]} == {429, 470}
    local.audit(y, g)

    # Independent necessary changes if this particular 28-star patch stays put.
    rows = {947: [331, 630, 350, 406, 697], 799: [308, 697, 470, 635, 636],
            801: [310, 697, 535, 674, 678], 696: [415, 697, 313, 534, 679],
            913: [330, 690, 350, 605, 697], 873: [329, 694, 351, 606, 697]}
    if index == 0:
        rows.update({798: [314, 674, 309, 573, 697], 945: [520, 697, 336, 521, 683]})
    else:
        rows.update({j: [316, 697, 536, 537, 670] for j in (919, 920)})
    tips = {k: (a, b) for a, b, k in h[847:1232]}
    used = {r[4] for r in local.ROWS+ROWS[:3]+DATA if r[0] == 'B'}
    assert len(used) == 38 and len(rows) == 8 and used.isdisjoint(rows)
    for k, row in rows.items():
        assert local.MOVED.isdisjoint(tips[k])
        f = g+[(*tips[k], 697)]
        assert pierces(y+[p[k]], tri.tests(f, [row]))
    print('other tips forced to change', sorted(rows))
    assert {r[3] for r in BRIDGES[index]} == set(rows)
    return restore(p, h, y, g, index, used)


def restore(p, h, y, g, index, used):
    # Map local tips back to their original labels, then close all other bridges.
    ids = {i: i for i in range(617)}
    tips = {(a, b): k for a, b, k in h[847:1232]}
    v = y[:617]+p[617:1002]
    for a, b, k in g[847:]:
        if b < 617:
            ids[k] = tips[a, b]
            v[ids[k]] = y[k]
    assert set(ids.values()) == set(range(617)) | used
    assert all(k in used or local.MOVED.isdisjoint((a, b)) for (a, b), k in tips.items())
    for t, j, c, u, d, z in BRIDGES[index]:
        assert tips[t, j] == u and tuple(sorted((t, j, c))) in h[:847]
        v[u] = five.point(v, t, j, c, d, z)
    changes = used | {row[3] for row in BRIDGES[index]}
    assert len(changes) == 46
    assert all(five.norm2(five.sub(v[i], p[i])).lo > 0 for i in changes)
    assert all(v[i] is p[i] for i in set(range(617, 1002))-changes)
    done = {t for t, _, _ in h[1232:]}
    keep = done - OMIT[index] - TARGET
    assert len(OMIT[index]) == 19 and OMIT[index] <= done - TARGET
    old = [r for r in h[1232:] if r[0] in keep]
    assert all(changes.isdisjoint(r) for r in old)
    names = {i: i for i in range(1002)}
    for i in sorted({i for r in old for i in r if i >= 1002}):
        names[i] = len(v)
        v.append(p[i])
    assert names[1008] == 1008
    f = h[:1232]+[tuple(names[i] for i in r) for r in old]
    for i in range(617, len(y)):
        if i not in ids:
            ids[i] = len(v)
            v.append(y[i])
    f.extend(tuple(sorted(ids[i] for i in r)) for r in g[847:] if r[1] >= 617)
    # Close 350 and a subset of the double fans without touching the tips.
    assert tips[350, 605] == 913 and tips[350, 406] == 947
    a = len(v)
    v.append(five.roots(v, 350, 913, 947)[1])
    f.extend([(350, 913, a), (350, 947, a)])
    recovered = {350}
    for t, u, j, k, d, z, sign in REFIT[index]:
        assert tips[tuple(sorted((t, j)))] == u
        assert {a for e, a in tips.items() if t in e} == {u, k}
        a, b = len(v), len(v)+1
        v.append(five.point(v, t, u, j, d, z))
        v.append(five.roots(v, t, a, k)[sign])
        f.extend([(t, u, a), (t, a, b), (t, k, b)])
        recovered.add(t)
    assert recovered <= OMIT[index]
    print('remaining omissions', sorted(OMIT[index]-recovered))
    keep |= recovered
    stars = tri.identify6(v, f)
    assert {t for t, n in stars.items() if n == 7} == set(range(232)) | keep | TARGET
    assert len(keep | TARGET) == [303, 293][index]
    local.audit(v, f)
    cuts(v, f, index, used)
    return v, f


def cuts(v, f, index, used):
    # Only the old disk and bridge faces enter these tests. All other
    # sixth-ring positions, including existing fan interiors, may change.
    data = json.loads(Path(__file__).with_name('long_straight_cuts656.json').read_text())
    m = len(v)
    groups = {}
    for t, u, w, tests in data[index]:
        assert {k for a, b, k in f[847:1232] if t in (a, b)} == {u, w}
        fan = f[:1232]+[(t, u, m), (t, w, m)]
        roots = five.roots(v, t, u, w)
        assert roots is not None and set(roots) == {row[0] for row in tests}
        support = {u, w}
        for sign, *row in tests:
            assert pierces(v+[roots[sign]], tri.tests(fan, [row]))
            support.update(i for i in row if 617 <= i < 1002)
        groups[t] = support
    assert len(groups) == 9 and set(groups) == {t for t in OMIT[index] if t < 379}-{350}
    for fixed, centers in [
        (set(), [(309, 310, 311, 343, 346, 351), (308, 310, 311, 316, 329, 343, 346, 351)]),
        (used, [(309, 310, 313, 329, 343, 346, 351), (308, 310, 313, 316, 329, 343, 346, 351)])
    ]:
        chosen = [groups[t]-fixed for t in centers[index]]
        assert all(chosen) and sum(map(len, chosen)) == len(set.union(*chosen))
        print('fixed patch tips', len(fixed), 'disjoint groups', [sorted(s) for s in chosen])


def verify(bases, original):
    local.reflected_inputs(bases, original)
    assert len(TARGET) == 28
    turn, = [r for r in DATA if r[0] == 'B' and r[4] == 656]
    assert turn == ['B', 408, 342, 179, 656, -1, -798087]
    assert -10100000 < turn[-1] < 14000000
    for i, base in enumerate(bases):
        for sides in local.COUNTS:
            print('sheet', i, 'side changes', sides)
            y, g = build(base, original, sides)
            stars = tri.identify6(y, g)
            required = TARGET | ({383, 484} if sides else set())
            assert {t for t, n in stars.items() if n == 7} == set(range(232)) | required
            boxes, fine = {(): (13315, 20776), (439, 484): (13398, 20930),
                           (439, 452): (13510, 21042)}[sides]
            assert local.audit(y, g) == (boxes-2*i, fine-2*i, 58, 0)
        direct_fit(base, original, i)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(hinges.previous.growth.verify(patch), patch[0])
