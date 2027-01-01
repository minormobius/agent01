"""A moving old triangle cuts off every completion at 233 on three arcs."""

import json
from pathlib import Path

from long_straight_pivot375 import (together, complete, repair, start, gains, build, both,
                                   point, roots, identify6, check_pairs, norm2, sub)
from long_straight_optimal import fan
from long_straight_gates import volume, collision
from long_straight_fiveleft import exclude
from long_straight_force305 import tests, retained, trial, filters
from long_straight_locks6 import joint, paired
from long_straight_paths import ray, complement, blocked, pierces, add, dot, cross, scale, Q, rat

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
FREE = {375, 427, 579}
AXIS = [114, 376, 113]


def angle(p, lo, hi):
    # Recover the signed half-angle tangent on the negative chart.
    u, v, z = (sub(p[i], p[114]) for i in (376, 113, 427))
    w = sub(v, scale(u, rat(1, 2)))
    c = dot(w, z)
    assert c.hi < 0
    x = -dot(cross(u, v), z) * (rat(3, 4) - c).inv()
    assert lo*Q < x.lo*10**6 <= x.hi*10**6 < hi*Q
    print('negative chart parameter between', lo, hi, 'millionths')


def project(patch, anchors, z, cuts, left, right, cases):
    p, f = retained(*patch, anchors)
    # None of these tests may constrain the three moving vertices.
    fixed = [u for u in f if FREE.isdisjoint(u)]
    assert left[0] == [233, 386, 109] and right[0] == [233, 553, 110]
    assert left[2] == [[-1, -1, 605, 907], [1, 1, 0, 231]]
    filters(p, fixed, left, right)
    n = len(p)
    rows = trial(fixed, 233, 386, 553, n, cases)
    assert all(FREE.isdisjoint(u) for u in left[1]+right[1]+cases)
    short = left[:2] + [[[-1, -1, 605, z], [1, 1, 0, 231]]]
    print('retain', anchors, 'exclude through', z, joint(
        p, short, right, rows, test=paired, depth_limit=42))

    band(p, f, left, z, cuts)


def band(p, f, left, z, cuts):
    # Only the first bridge and triangle 114,376,427 are needed now.
    assert (114, 376, 427) in f and (113, 114, 376) in f
    contacts = DATA['contacts']
    assert all(set(row) <= {114, 376, 427, 233, 386, 617} for row in contacts)
    assert all(427 in row and 617 in row for row in contacts)
    tests([u for u in f if max(u) < 617]+[(233, 386, 617)], contacts)
    assert Q % 10**6 == 0
    counts = []
    for a, b in zip(cuts, cuts[1:]):
        assert 0 <= a < b <= 10**6
        w = p[:617]
        w[427] = add(p[114], ray(p, AXIS, (-1, 1, a*(Q//10**6), b*(Q//10**6))))
        counts.append(blocked(w, left[0], contacts, [(-1, -1, z, 907)], tip=617))
    print('arc', cuts[0], cuts[-1], 'intervals, leaves, paired',
          len(counts), *map(sum, zip(*counts)))


def truncate(patch):
    # Both roots for old vertex 375 cross old faces near the upper end.
    p, f = retained(*patch, [])
    assert (114, 118, 375) in f and (114, 375, 427) in f
    rows = tests(f, [[75, 76, 114, 375, 427], [76, 140, 114, 375, 427],
                     [375, 427, 76, 140, 141]])
    cuts = DATA['end']
    assert cuts[0] == 406250 and cuts[-1] == 409000
    for a, b in zip(cuts, cuts[1:]):
        assert a < b
        w = p.copy()
        w[427] = add(p[114], ray(p, AXIS, (-1, 1, a*(Q//10**6), b*(Q//10**6))))
        choices = roots(w, 114, 118, 427)
        assert choices and set(choices) == {-1, 1}
        for choice in choices.values():
            w[375] = choice
            assert paired(w, rows)
    print('old end intervals', len(cuts)-1)


def precise(w, rows):
    signs = {}
    for row in rows:
        for k, _ in row:
            if k not in signs:
                z = volume(*(w[i] for i in k))
                signs[k] = 1 if z.lo > 0 else -1 if z.hi < 0 else 0
    return bool(collision(rows, signs))


def coupled(patch):
    # The free 378 fan has two tips and a last point. Project onto
    # just its tip on 378--479 before crossing with the fan at 233.
    p, f = retained(*patch, [236])
    fixed = [u for u in f if FREE.isdisjoint(u)]
    a, b, cases = DATA['gate']
    assert len(p) == 620
    assert a[0] == [378, 387, 111] and b[0] == [378, 479, 112]
    assert b[2] == [[-1, -1, 0, 147], [-1, 1, 0, 1000], [1, -1, 119, 1000]]
    filters(p, fixed, a, b)
    rows = trial(fixed, 378, 387, 479, 620, cases)
    short = b[:2]+[[b[2][0], [-1, 1, 0, 888]]]
    print('projection at 378', joint(p, a, short, rows, test=paired, depth_limit=42))

    # First cut the remaining 427 range against the bridge at 233.
    anchors, z, _, left, right, _ = DATA['projections'][1]
    assert anchors == [236] and z == 693
    cuts = DATA['cuts']
    assert cuts[0] == 105000 and cuts[-1] == 406250
    band(p, f, left, 778, cuts)
    mid = left[:2]+[[[-1, -1, 693, 778]]]
    local = trial(fixed, 233, 386, 553, 620, DATA['local'])
    # Labels 620..622 here belong to 233. Only 623 belongs to 378.
    crossing = tests(fixed+[(233, 621, 622), (378, 479, 623)],
                     [[378, 623, 233, 621, 622]])
    def polygon(d, sign, start):
        # In homogeneous coordinates the tip is quadratic in t. The
        # three Bernstein weights after dehomogenizing are positive
        # multiples of (1-s)^2, 2s(1-s), s^2 for 0 <= s <= 1.
        u = sub(p[479], p[378])
        v = sub(p[112], p[378])
        o = add(p[378], scale(u, rat(1, 2)))
        w = sub(v, scale(u, rat(1, 2)))
        n = cross(u, v)
        a = rat(start, 1000)
        for lo, hi in [(a, a), (a, rat(1)), (rat(1), rat(1))]:
            r = add(scale(w, rat(1)-lo*hi), scale(n, rat(sign)*(lo+hi)))
            yield add(o, scale(r, rat(d)*(rat(1)+lo*hi).inv()))

    vertices = [v for d, s, t in [(-1, 1, 888), (1, -1, 119)] for v in polygon(d, s, t)]

    def check(w, rows):
        if paired(w, rows):
            return True
        # For each actual 233 fan, endpoints beyond its face along
        # rays through the relative interior form a convex set. Check
        # the control vertices of both arcs against that one face.
        if all(pierces(w+[v], crossing) for v in vertices):
            return True
        return precise(w, rows)

    print('coupled 233 and 378', joint(p, mid, right, local, test=check, depth_limit=42))


def last236(patch):
    # If both tips stay, the final point cannot switch roots.
    p, f = retained(*patch, [236])
    assert set(f[847:]) == {(236, 589, 617), (236, 388, 618),
                            (236, 617, 619), (236, 618, 619)}
    det = dot(cross(sub(p[617], p[236]), sub(p[618], p[236])), sub(p[619], p[236]))
    assert det.hi < 0
    p[619] = roots(p, 236, 617, 618)[1]
    assert pierces(p, tests(f, [[236, 619, 111, 378, 387]]))


def limits(patch):
    p, f = retained(*patch, [])
    fixed = [u for u in f if FREE.isdisjoint(u)]
    edge, cases, keep = DATA['arc']
    assert edge == AXIS and (113, 114, 376) in f and (114, 376, 427) in f
    assert keep == [[-1, 1, 105, 409], [1, -1, 0, 170]]
    tests(fixed+[(114, 376, 617)], cases)
    print('free circle', blocked(p, edge, cases, complement(keep), tip=617))
    angle(p, 120550, 120790)
    for row, (centers, z, end) in zip(DATA['projections'], [
            ([], 612, 121120), ([236], 693, 144000)],
            strict=True):
        assert row[:2] == [centers, z]
        assert row[2][0] == 105000 and row[2][-1] == end
        project(patch, *row)
    last236(patch)
    truncate(patch)
    coupled(patch)
    assert exclude(patch, '234new')[0] == {235}
    assert exclude(patch, '334')[0] == {326, 331, 333, 337}


def control(patch, turn, rows, expected, absolute=False):
    w, h = patch
    p, f = w[:617], h[:847]
    assert {u for u in f if FREE.intersection(u)} == {
        (114, 375, 427), (114, 376, 427), (114, 118, 375),
        (118, 375, 579), (118, 578, 579)}
    p[427] = point(p, 114, 376, 113 if absolute else 427, -1 if absolute else 1, turn)
    p[375] = roots(p, 114, 118, 427)[-1]
    p[579] = roots(p, 118, 375, 578)[-1]
    assert norm2(sub(p[427], w[427])).lo > 0
    for sign, arms in rows:
        t = arms[0][0]
        assert all(a[0] == t for a in arms)
        fan(p, f, t, sign, [a[1:] for a in arms])
    counts = identify6(p, f)
    assert {t for t, n in counts.items() if n == 7} == set(range(232)) | expected
    check_pairs(p, f, FREE | set(range(617, len(p))))
    if len(expected) == 5:
        original = {(a, b): k for a, b, k in h[847:1232]}
        for i, j, k in f[847:]:
            if i == 236 and j < 617:
                assert norm2(sub(p[k], w[original[i, j]])).lo > 0
        angle(p, 380000, 406250)
    else:
        angle(p, 121120, 409000)
    print('control', sorted(expected))
    return p, f


def single(patch, t):
    # Keep just one of the five local fans, in its construction order.
    w, h = patch
    keep = [u for u in h[847:] if u[0] == t]
    labels = list(range(617)) + sorted({i for u in keep for i in u if i >= 617})
    assert len(keep) == 4 and len(labels) == 620
    ids = {j: i for i, j in enumerate(labels)}
    f = h[:847]+[tuple(sorted(ids[i] for i in u)) for u in keep]
    return [w[j] for j in labels], f


def exchange(patch):
    # Holding 378 prevents even the first bridge of 232.
    p, f = single(patch, 378)
    edge, cases, keep = DATA['bridge232']
    assert edge == [232, 387, 111] and keep == [] and (111, 232, 387) in f
    tests(f+[(232, 387, 620)], cases)
    print('378 blocks 232--387', blocked(p, edge, cases, tip=620))

    for original, target in [(236, 235), (375, 256), (376, 256)]:
        p, f = single(patch, original)
        l, r, cases = DATA['blocks'][str(original)]
        assert l[0][0] == r[0][0] == target
        filters(p, f, l, r)
        rows = trial(f, target, l[0][1], r[0][1], 620, cases)
        print(original, 'blocks', target, joint(p, l, r, rows, test=paired, depth_limit=42))

    p, f = single(patch, 233)
    for sign, arms in DATA['exchange']:
        t = arms[0][0]
        assert all(a[0] == t for a in arms)
        fan(p, f, t, sign, [a[1:] for a in arms])
    counts = identify6(p, f)
    assert {t for t, n in counts.items() if n == 7} == set(range(232)) | {232, 233, 235, 256}
    check_pairs(p, f, set(range(620, len(p))))
    return p, f


def verify(patch):
    limits(patch)
    control(patch, 12305000, [(-1, [[233, 386, 109, -1, -61900000],
                                  [233, 553, 110, -1, 0]])], {233}, True)
    for row, extra in zip(DATA['controls'], [set(), {236}, {378}, {236, 378}], strict=True):
        local = control(patch, *row, {233, 375, 376} | extra)
    exchange(local)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O')
    q, g = together(*complete(*repair(*start())))
    verify(both(q, gains(*build(q, g))[-1]))
