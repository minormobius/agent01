"""Enumerate the alternative five-site supports after the 426 obstruction."""

from collections import Counter, defaultdict
from itertools import combinations
import json
import subprocess
import tempfile
import sys
from pathlib import Path

import long_straight_next426 as last
from long_straight_next426 import choices, free, gain, gate, keep, six, tri, five
from check import cross, dot, sub


def enumerate_five(base):
    # The four- and five-change theorems place >=4 changes in J
    # and all 5 in the 137-label region. Count here in G (142 labels).
    sites = keep.LARGER
    assert sites <= last.REGION and choices.J <= sites
    assert last.screen(base) == {414, 535, 572}
    rules = six.prev.pins(base, six.DATA['pins'], six.LARGE, six.LARGE)
    rules += six.prev.pins(base, choices.DATA['pins'], choices.J | choices.EXTRA, choices.J)
    rules += [(313, {206, 207, 415, 535}), (200, {96, 199, 201, 306}),
              (542, {199, 305, 543, 96, 198})]
    forced = defaultdict(list)
    for i, support in rules:
        assert support <= last.REGION
        if i in sites:
            forced[i].append(support & sites)
    gaps = choices.demands()
    assert set.union(*gaps) <= sites
    found = set()

    def visit(chosen, excluded):
        if len(chosen-choices.J) > 1:
            return
        pending = [g for g in gaps if chosen.isdisjoint(g)]
        for i in sorted(chosen):
            pending.extend(g for g in forced[i] if chosen.isdisjoint(g))
        if len(chosen) == 5:
            if not pending:
                found.add(tuple(sorted(chosen)))
            return
        # Exhaust the budget even if all obligations are currently met.
        pool = min(pending, key=lambda g: len(g-excluded)) if pending else sites-chosen
        for i in sorted(pool-excluded):
            visit(chosen | {i}, excluded)
            excluded = excluded | {i}

    visit(set(), set())
    assert len(found) == 1734
    live = [e for e in sorted(found) if 534 not in e or len(set(e)-gate.MOVED) >= 2]
    overlap = Counter(len(set(e) & gate.MOVED) for e in live)
    assert overlap == {0: 914, 1: 638, 2: 148}
    print('five in G, before and after 534 implication', len(found), len(live), overlap)
    return live


def neighbors(old):
    stars = defaultdict(set)
    for i, j in tri.edges(old):
        stars[i].add(j)
        stars[j].add(i)
    return stars


def blocked(p, anchors):
    for a, b, c, d in combinations(sorted(anchors), 4):
        vol = dot(sub(p[a], p[d]), cross(sub(p[b], p[d]), sub(p[c], p[d])))
        if vol.lo > 0 or vol.hi < 0:
            return True
    return False


def box(p, face):
    return [(min(p[j][i].lo for j in face), max(p[j][i].hi for j in face))
            for i in range(3)]


def filter_disk(base, live, *, allowed=None, expected=735, optional=frozenset()):
    # All positions in allowed outside the changed set are fixed.
    # Optional sites are free and cannot trigger a moved-site implication.
    assert all(optional <= set(e) for e in live)
    q, h = base
    old = h[:847]
    stars = neighbors(old)
    if allowed is not None:
        assert all(set(e) <= allowed for e in live)
        for row in stars.values():
            row.intersection_update(allowed)
    edges = tri.edges(old)
    open_sets = [e for e in live if not any(blocked(q, stars[i]-set(e)) for i in e if i not in optional)]
    if expected is not None:
        assert len(open_sets) == expected
    boxes = [(t, box(q, t)) for t in old]
    projections = {}

    def mirror(i, anchors):
        key = (i, tuple(sorted(anchors)))
        if key in projections:
            return projections[key]
        if allowed is not None:
            a, b, c = (q[j] for j in key[1])
            n = cross(sub(b, a), sub(c, a))
            if dot(n, n).lo <= 0:
                # This triple cannot certify a reflection.
                projections[key] = []
                return []
        p = tri.reflected(q, i, key[1], edges)
        for _ in range(3):
            p[i] = keep.seven.refine(p[i], *(p[j] for j in key[1]))
        hits = []
        for face in old:
            if i not in face:
                continue
            moved = box(p, face)
            for other, bounds in boxes:
                if i in other or any(b < c or d < a for (a, b), (c, d)
                                     in zip(moved, bounds, strict=True)):
                    continue
                for row in free.crossing.between([face], [other]):
                    if allowed is not None and not set(row) <= allowed:
                        continue
                    if i in row and five.pierces(p, tri.tests([face, other], [row])):
                        hits.append(set(row)-{i})
        projections[key] = hits
        return hits

    final = []
    for e in open_sets:
        changed = set(e)
        if any(changed.isdisjoint(hit) for i in e if i not in optional
               for anchors in combinations(sorted(stars[i]-changed), 3)
               for hit in mirror(i, anchors)):
            continue
        final.append(e)
    print('after four neighbors, after mirrors', len(open_sets), len(final))
    return final


def projection(base, cases, mode, bits, exe):
    active = set().union(*cases)
    assert {207, 313, 535, 201, 202, 203, 309}.isdisjoint(active)
    assert all(534 in e for e in cases)
    if mode == 1:
        assert 308 not in active
    elif mode == 2:
        assert 573 not in active
    else:
        assert active == {308, 414, 534, 572, 573}
    chain(gate.relay.reflect(base), last.REGION-active | {534}, mode, bits, exe)


def chain(base, fixed, mode, bits, exe, *, quiet=False):
    p, h = base
    assert {201, 202, 203, 309} <= fixed
    assert mode != 1 or 308 in fixed
    assert mode != 2 or 573 in fixed
    assert {(202, 203, 309), (201, 202, 308)} <= set(h[:847])
    core = [f for f in h[:847] if set(f) <= fixed-{308, 573, 572, 414}]
    lines = [[bits, mode]]+free.crossing.coordinates(p[:617], bits)
    live = []
    for group in [[(202, 309, 573)], [(201, 202, 308)], [(202, 308, 572), (202, 572, 573)]]:
        assert set(group) <= set(h[:847])
        live += group
        rows = free.crossing.between(group, core+live)
        tri.tests(core+live, rows)
        lines.extend([[len(rows)], *rows])
    if mode == 3:
        wing = [(201, 307, 414), (201, 308, 414)]
        assert 307 in fixed and set(wing) <= set(h[:847])
        faces = core+live[:2]+wing
        rows = free.crossing.between(wing, faces)
        tri.tests(faces, rows)
        lines.extend([[len(rows)], *rows])
    request = ''.join(' '.join(map(str, row))+'\n' for row in lines)
    result = subprocess.run([exe], input=request, text=True, check=True, stdout=subprocess.PIPE)
    calls, leaves = map(int, result.stdout.split())
    assert 2*leaves-calls == (16 if mode == 3 else 4)
    if not quiet:
        print('mode, nodes, leaves', mode, calls, leaves)
    return calls, leaves


def reduce_cases(base, candidates, bits, exe):
    hard = []
    groups = [[], [], []]
    for e in candidates:
        if 534 in e and set(e).isdisjoint({207, 313, 535}):
            groups[0 if 308 not in e else 1 if 573 not in e else 2].append(e)
        else:
            hard.append(e)
    assert list(map(len, groups)) == [21, 7, 1]
    for mode, group in enumerate(groups, 1):
        projection(base, group, mode, bits, exe)
    return hard


def verify(bases, bits):
    expected = json.loads(Path(__file__).with_suffix('.json').read_text())
    assert len(expected) == 289
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'chain'
        tri.compile_cover(Path(__file__).with_suffix('.cpp'), exe, bits)
        for base in bases:
            initial = enumerate_five(base)
            candidates = filter_disk(base, initial)
            assert len(candidates) == 318
            remaining = reduce_cases(base, candidates, bits, exe)
            assert list(map(list, remaining)) == expected
            assert all(309 not in e and 207 not in e for e in remaining)
            assert all(534 not in e or 313 in e or 535 in e for e in remaining)
            near = [i for i, e in enumerate(remaining) if len(set(e) & gate.MOVED) == 2]
            assert near == [30, 73, 88, 120, 246, 278, 281, 284]
            print('five-site candidates, nearest indices', len(remaining), near)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
