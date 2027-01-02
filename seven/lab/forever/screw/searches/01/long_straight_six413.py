"""Force six local changes using only 413, 568 and 569."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_five413 as prev
from long_straight_five413 import free, tri, five, gain
from long_straight_19 import circle
from check import Q, I, add, sub, dot

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
LEFT, RIGHT = set(DATA['left']), set(DATA['right'])
REGION = LEFT | RIGHT
LARGE = REGION | set(DATA['extra'])
# The old pair tests also use the labels of the corresponding free fan.
PROJECTION = {
    434: {9, 93, 95, 105, 106, 107, 198, 199, 203, 204, 205, 291,
          292, 293, 304, 305, 413, 434, 435, 551},
    534: {64, 177, 178, 179, 180, 202, 206, 207, 308, 309, 312, 313,
          314, 341, 343, 415, 465, 534, 535, 572, 573},
    569: {33, 49, 50, 59, 60, 64, 93, 171, 175, 176, 177, 178, 179,
          180, 205, 206, 311, 312, 344, 345, 533, 568, 569},
}
PAIRS = [(207, 313, 534, 535, 314), (176, 345, 569, 568, 344),
         (107, 292, 434, 435, 293)]
RANGES = {534: [(-77, 103), (-77, 5)], 569: [(-52, 2), None], 434: [(-344, 195), None]}
UNIT = 2048


def project(base, edge, allowed, bits, exe, *, empty=False, ranges=RANGES, negative=None):
    o, j, a, b, k = edge
    q, h = base
    old = h[:847]
    assert len(set(edge)) == 5 and set(edge) <= allowed
    core = [f for f in old if set(f) <= allowed-{a, b}]
    # Other moving sites may be omitted. Use only the three triangles
    # required by this projection and the allowed fixed core.
    first = [f for f in old if a in f and b not in f and set(f) <= allowed]
    both = [f for f in old if b in f and set(f) <= allowed]
    assert first == [tuple(sorted((o, j, a)))]
    assert set(both) == {tuple(sorted((o, a, b))), tuple(sorted((o, k, b)))}
    rows = [free.crossing.between(first, core),
            free.crossing.between(both, core+first+both)]
    lines = [[bits, *edge]]+free.crossing.coordinates(q[:617], bits)
    for group, faces in zip(rows, (core+first, core+first+both), strict=True):
        tri.tests(faces, group)
        assert set().union(*group) <= allowed
        lines.extend([[len(group)], *group])
    request = ''.join(' '.join(map(str, line))+'\n' for line in lines)
    args = [exe, '--empty'] if empty else [exe]
    result = subprocess.run(args, input=request, text=True, stdout=subprocess.PIPE, check=True)
    *pieces, totals = result.stdout.splitlines()
    excluded, count = map(int, totals.split())
    assert count == len(pieces)
    if empty:
        assert count == 0 and excluded > 0, (a, count)
        print('empty old pair, leaves', a, b, excluded)
        return
    assert count > 0
    for piece in pieces:
        d, l, mask = map(int, piece.split())
        assert d in (1, -1) and mask in (1, 2, 3)
        assert d == 1 or negative is not None
        spans = ranges[a] if d == 1 else negative
        for bit, span in zip((1, 2), spans, strict=True):
            if mask & bit:
                assert span and span[0] <= l < span[1], (a, piece, span)
    print('old pair, discarded leaves, retained intervals', a, b, excluded, count)
    return [tuple(map(int, row.split())) for row in pieces]


def fan_cover(base, edge, job, bits, exe, *, ranges=RANGES):
    q, h = base
    o, j, a, b, k = edge
    x, rows, _ = job
    reconstruct = b in free.support(job)
    lo, hi = ranges[a][0]
    if reconstruct:
        assert ranges[a][1] is None
        cuts = list(range(lo, hi+1))
    else:
        assert all(not interval or lo <= interval[0] < interval[1] <= hi
                   for interval in ranges[a])
        cuts = [lo, 0, hi]
    assert Q % UNIT == 0
    visits = 0
    for l, r in zip(cuts, cuts[1:]):
        assert l < r and (l >= 0 or r <= 0)
        z = I(min(abs(l), abs(r))*(Q//UNIT), max(abs(l), abs(r))*(Q//UNIT))
        p = q[:617]
        p[a] = add(p[o], circle(sub(q[j], q[o]), sub(q[a], q[o]),
                                1, z, 1 if l >= 0 else -1))
        if reconstruct:
            roots = five.roots(p, o, a, k)
            assert roots is not None and 1 in roots
            p[b] = roots[1]
        counts = free.visit((p, h), x, rows, bits, exe)
        assert counts is not None, (a, l, r)
        visits += counts[0]
    print('turn, free fan, intervals, product visits', a, x[0], len(cuts)-1, visits)


def requirements(base, bits, old, fan):
    items = {r[0][0]: r for r in json.loads(free.HERE.with_suffix('.json').read_text())['common']}
    direct, right, erased = prev.demands(base, bits, fan, prev.FANS[:2])
    left = [direct, erased]
    right = [right, free.support(items[568])]
    q, h = base
    es = tri.edges(h[:847])
    # If 535 changes with its neighbors fixed, the second cover still
    # excludes 568. Drop 535 from this requirement.
    reflected = tri.reflected(q, 535, [207, 314, 534], es)
    for p in (q, reflected):
        counts = free.visit((p, h), *items[568][:2], bits, fan)
        assert counts is not None
        print('568 fan, visits', counts[0])
    right.append((right[1] | {207, 314, 534})-{535})
    for edge in PAIRS:
        a, b = edge[2:4]
        job = prev.trim(items[413], prev.FANS[0][1]) if a == 434 else items[569]
        project(base, edge, PROJECTION[a] | free.support(job), bits, old)
        fan_cover(base, edge, job, bits, fan)
        gap = (PROJECTION[a] | free.support(job))-{a, b}
        (left if a == 434 else right).append(gap)
    assert set.union(*left) <= LEFT and set.union(*right) <= RIGHT
    return left, right


def check(base, left, right):
    q, h = base
    es = tri.edges(h[:847])
    rules = prev.pins(base, DATA['pins'], LARGE, LARGE)
    # The 313 implication from the four-center verifier.
    w = tri.reflected(q, 313, [206, 207, 415], es)
    assert all(tuple(sorted(e)) in es for e in
               [(207, 535), (207, 534), (313, 534), (534, 535)])
    z = dot(sub(w[313], w[207]), sub(w[535], w[207]))
    assert 2*z.hi < -Q
    rules.append((313, {206, 207, 415, 535}))
    for region, gaps, minimum in [(LEFT, left, 3), (RIGHT, right, 3), (REGION, left+right, 6)]:
        assert not prev.screen(gaps, rules, region, minimum-1, region)
    # For the right pair alone, exclude all ten labels of the A
    # triples from the region and use no left requirements.
    right_region = LARGE-set().union(*DATA['A'])
    assert len(right_region) == 102
    triples = prev.screen(right, rules, right_region, 3, RIGHT)
    assert triples == list(map(tuple, DATA['B']))
    # Any changes outside REGION but in LARGE would already exceed six.
    cases = prev.screen(left+right, rules, LARGE, 6, REGION)
    product = sorted(tuple(sorted(a+b)) for a in DATA['A'] for b in DATA['B'])
    assert len(cases) == 35 and all(len(set(t)) == 6 for t in cases)
    assert cases == product
    print('three centers, six required, candidate pairs of triples', len(cases))


def verify(bases, bits):
    assert (len(LEFT), len(RIGHT), len(REGION), len(LARGE)) == (42, 58, 93, 112)
    assert LARGE <= set(range(617))-{330, 410, 439, 484, 509, 558}
    with tempfile.TemporaryDirectory() as tmp:
        old, fan = [Path(tmp)/s for s in ('old', 'fan')]
        tri.compile_cover(Path(__file__).with_suffix('.cpp'), old, bits)
        tri.compile_cover(free.HERE.with_suffix('.cpp'), fan, bits)
        for index, base in zip(range(2), bases, strict=True):
            print('sheet', index, 'bits', bits)
            free.controls(base, bits, fan)
            check(base, *requirements(base, bits, old, fan))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
