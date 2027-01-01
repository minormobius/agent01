"""Four compatible exchanges on one fifth disk. All 16 keep every bridge."""

from itertools import combinations
import json
from pathlib import Path

from long_straight_threegains import (build, together, complete, repair, start, gains,
                                      point, roots, identify6, check_pairs, norm2, sub, Q)
from long_straight_ninetransfer import fans
from long_straight_fiveleft import exclude
from long_straight_pair233 import obstruction
from long_straight_force305 import retained, filters, trial, tests
from long_straight_stuck6 import paired, joint, at_334, minimum
from long_straight_gates import blocked
from long_straight_paths import ray, complement, add, dot, cross


DATA = json.loads(Path(__file__).with_suffix('.json').read_text())


def exchange(patch, mask):
    w, h = patch
    p, f = w[:1002], h[:1232]
    tips, prev = fans(w, h)
    assert set(tips.values()) == set(range(617, 1002))
    final = prev.copy()
    edited, fresh, removed, gained = set(), set(), set(), set()
    for i, (drop, gain, data) in enumerate(DATA['blocks']):
        if not mask & (1 << i):
            continue
        for t in drop:
            del final[t]
            removed.add(t)
        gained.update(gain)
        for sign, arms in data:
            assert len(arms) == (2 if sign else 1)
            pair = []
            for a, b, c, d, x in arms:
                k = tips[a, b]
                assert (c, a, b) in f[:847] and k not in edited
                p[k] = point(p, a, b, c, d, x)
                assert norm2(sub(p[k], w[k])).lo > 0
                edited.add(k)
                pair.append(k)
            if sign:
                assert a == arms[0][0] and a not in fresh
                assert set(pair) == {k for e, k in tips.items() if a in e}
                final[a] = roots(p, a, *pair)[sign]
                fresh.add(a)
    assert set(final) == (set(prev)-removed) | gained
    assert gained == fresh-set(prev)
    changed = edited.copy()
    for t, last in sorted(final.items()):
        a, b = [k for e, k in tips.items() if t in e]
        if t in fresh:
            assert {a, b} <= edited
            changed.add(len(p))
        else:
            assert edited.isdisjoint((a, b)) and last is prev[t]
        f.extend([(t, a, len(p)), (t, b, len(p))])
        p.append(last)
    counts = identify6(p, f)
    assert {t for t, n in counts.items() if n == 7} == set(range(232)) | set(final)
    assert len(final) == 142 - int(bool(mask & 8))
    check_pairs(p, f, changed)
    disrupted = removed | (fresh & set(prev))
    print('mask', mask, 'tips', len(edited), 'disrupted', sorted(disrupted))
    if mask == 15:
        assert len(edited) == 21 and len(disrupted) == 9
        assert set(prev) | set(final) == set(range(232, 379))
        assert set(range(232, 379))-set(final) == {235, 333, 352, 355, 376, 378}
    return p, f


def cones(p, left, right):
    # Two triangular cones based at 610. Strictly positive dependence
    # of (A, B, -C, -D) gives a common ray in both relative interiors.
    def visit(x, y, u, v, depth):
        a = sub(p[354], p[610])
        b = add(a, ray(p, left, (-1, -1, x, y)))
        c = sub(p[610], p[609])
        d = sub(c, ray(p, right, (-1, 1, u, v)))
        values = []
        for i, (l, m, n) in enumerate(combinations((a, b, c, d), 3)):
            z = dot(l, cross(m, n))
            values.append(z if i % 2 == 0 else -z)
        if all(z.lo > 0 for z in values) or all(z.hi < 0 for z in values):
            return 1
        assert depth < 30
        if y-x >= v-u:
            m = (x+y)//2
            return visit(x, m, u, v, depth+1)+visit(m, y, u, v, depth+1)
        m = (u+v)//2
        return visit(x, y, u, m, depth+1)+visit(x, y, m, v, depth+1)

    assert Q % 1000 == 0
    return visit(*(a*(Q//1000) for a in (125, 223, 228, 672)), 0)


def four(patch):
    assert exclude(patch, '354')[0] == {355}
    for t in (322, 353, 352):
        p, f = retained(*patch, [t])
        l, r, cases = DATA[str(t)]
        assert l[0] == [354, 404, 167] and r[0] == [354, 610, 168]
        if t == 352:
            assert r[2][0] == [-1, -1, 0, 125]
            keep = [[-1, -1, 0, 223]]+r[2][1:]
            filters(p, f, l, r[:2]+[keep])
        else:
            filters(p, f, l, r)
        rows = trial(f, 354, 404, 610, len(p), cases)
        print('354 retaining', t, joint(p, l, r, rows, test=paired, depth_limit=42))
        if t != 352:
            continue
        edge, contacts, arcs = DATA['edge']
        assert edge == [609, 610, 168] and (168, 609, 610) in f
        assert arcs == [[-1, 1, 228, 672]]
        assert sum(609 in face and 610 in face for face in f) == 1
        tests(f+[(609, 610, len(p))], contacts)
        blocked(p, edge, contacts, complement(arcs), tip=len(p))
        print('354 and bridge across 609–610', cones(p, r[0], edge))


def two(patch):
    groups = []
    for group, l, r, cases in DATA['334']:
        p, f = retained(*patch, group)
        assert l[0] == [334, 560, 186] and r[0] == [334, 429, 187]
        filters(p, f, l, r)
        rows = trial(f, 334, 560, 429, len(p), cases)
        counts = joint(p, l, r, rows, test=paired, depth_limit=42, retry=at_334)
        print('334 retaining', group, counts)
        groups.append(set(group))
    assert minimum(groups) == 2
    return groups


def verify(patch):
    four(patch)
    groups = two(patch) + [{322}, {352}, {353}, {355}]
    groups.extend(exclude(patch, name)[0] for name in ('233new', '234new', '375'))
    groups.append(obstruction(patch))
    assert minimum(groups) == 9
    for mask in range(1, 16):
        exchange(patch, mask)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O')
    verify(gains(*build(*together(*complete(*repair(*start())))))[-1])
